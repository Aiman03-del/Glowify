// Stripe test-mode demo payments.
//
// This module mirrors the shape of Stripe's PaymentIntent flow
// (createPaymentIntent -> confirmCardPayment) but runs entirely in the
// browser: no real Stripe account, keys, or charges are involved. It lets
// customers and the shop owner walk through a realistic card checkout while
// the store is being set up.
//
// Going live later:
//   1. Create a Stripe account and add these environment variables:
//        NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...   (browser-safe)
//        STRIPE_SECRET_KEY=sk_live_...                    (server only,
//                                                          never expose it
//                                                          to the browser)
//   2. Add a server route (e.g. app/api/create-payment-intent/route.ts)
//      that creates the PaymentIntent with the secret key and returns its
//      client_secret.
//   3. Swap the two functions below for @stripe/stripe-js calls:
//      loadStripe(NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY), then
//      stripe.confirmCardPayment(clientSecret, { payment_method: ... }).
//      The checkout UI only depends on the types exported here, so it does
//      not need to change.
//
// Test cards (Stripe's published test numbers):
//   4242 4242 4242 4242  -> payment succeeds
//   4000 0000 0000 0002  -> card is declined
//   4000 0000 0000 9995  -> declined, insufficient funds
// Any other number that passes the Luhn check also succeeds in test mode,
// with any future expiry date and any 3-4 digit CVC.

export type CardDetails = {
  number: string;
  /** MM/YY */
  expiry: string;
  cvc: string;
  name: string;
};

export type CardField = keyof CardDetails;
export type CardErrors = Partial<Record<CardField, string>>;

export type PaymentIntent = {
  id: string;
  clientSecret: string;
  /** Amount in the smallest currency unit (cents), like Stripe. */
  amount: number;
  currency: string;
  status: "requires_payment_method" | "processing" | "succeeded";
};

export type ConfirmResult = {
  paymentIntent: PaymentIntent;
  last4: string;
  brand: string;
};

export class StripeDemoError extends Error {
  code: string;
  declineCode?: string;
  field?: CardField;

  constructor(message: string, code: string, options?: { declineCode?: string; field?: CardField }) {
    super(message);
    this.name = "StripeDemoError";
    this.code = code;
    this.declineCode = options?.declineCode;
    this.field = options?.field;
  }
}

/** True while card payments run in test mode (no real charge is made). */
export const STRIPE_TEST_MODE = true;

/** Publishable key placeholder for the future live integration. */
export const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";

export const TEST_CARD_HINT = "Test card: 4242 4242 4242 4242 · any future expiry · any CVC";

const DECLINE_CARDS: Record<string, { message: string; declineCode: string }> = {
  "4000000000000002": {
    message: "Your card was declined. Please try a different card, or use the test card 4242 4242 4242 4242.",
    declineCode: "generic_decline",
  },
  "4000000000009995": {
    message: "Your card has insufficient funds. Please try a different card.",
    declineCode: "insufficient_funds",
  },
  "4000000000000069": {
    message: "Your card has expired. Please try a different card.",
    declineCode: "expired_card",
  },
  "4000000000000127": {
    message: "The CVC on your card is incorrect. Please check it and try again.",
    declineCode: "incorrect_cvc",
  },
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomSuffix(length: number) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let out = "";
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** Group a card number in fours for display, e.g. "4242 4242 4242 4242". */
export function formatCardNumber(value: string): string {
  return digitsOnly(value)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

/** Format an expiry as MM/YY while typing. */
export function formatExpiry(value: string): string {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function cardBrand(number: string): string {
  const digits = digitsOnly(number);
  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
  if (/^3[47]/.test(digits)) return "American Express";
  if (/^6(011|5)/.test(digits)) return "Discover";
  return "Card";
}

export function luhnValid(number: string): boolean {
  const digits = digitsOnly(number);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

/** Validate card fields for inline form errors. Empty object means valid. */
export function validateCard(card: CardDetails): CardErrors {
  const errors: CardErrors = {};
  const digits = digitsOnly(card.number);

  if (!digits) errors.number = "Enter your card number.";
  else if (digits.length < 15) errors.number = "Card number is incomplete.";
  else if (!luhnValid(digits)) errors.number = "This card number doesn't look right. Check it and try again.";

  const expiryMatch = card.expiry.trim().match(/^(\d{2})\/(\d{2})$/);
  if (!card.expiry.trim()) {
    errors.expiry = "Enter the expiry date.";
  } else if (!expiryMatch) {
    errors.expiry = "Use MM/YY format.";
  } else {
    const month = Number(expiryMatch[1]);
    const year = 2000 + Number(expiryMatch[2]);
    if (month < 1 || month > 12) {
      errors.expiry = "Month must be between 01 and 12.";
    } else {
      // A card is valid through the end of its expiry month.
      const endOfMonth = new Date(year, month, 0, 23, 59, 59);
      if (endOfMonth < new Date()) errors.expiry = "This card has expired.";
    }
  }

  const cvc = digitsOnly(card.cvc);
  if (!cvc) errors.cvc = "Enter the CVC.";
  else if (cvc.length < 3 || cvc.length > 4) errors.cvc = "CVC is 3 or 4 digits.";

  if (!card.name.trim()) errors.name = "Enter the name on the card.";

  return errors;
}

/**
 * Create a test-mode PaymentIntent. `amount` is in dollars (e.g. 42.5);
 * the returned intent stores cents, matching Stripe's convention.
 */
export async function createPaymentIntent(amount: number, currency = "usd"): Promise<PaymentIntent> {
  await delay(450);
  const id = `pi_test_${randomSuffix(24)}`;
  return {
    id,
    clientSecret: `${id}_secret_${randomSuffix(24)}`,
    amount: Math.round(amount * 100),
    currency,
    status: "requires_payment_method",
  };
}

/**
 * Confirm a test-mode PaymentIntent with card details.
 * Resolves with the succeeded intent, or throws StripeDemoError with a
 * customer-friendly message (declines, invalid card, expired card, ...).
 */
export async function confirmCardPayment(intent: PaymentIntent, card: CardDetails): Promise<ConfirmResult> {
  await delay(1400);

  const errors = validateCard(card);
  const firstField = (Object.keys(errors) as CardField[])[0];
  if (firstField) {
    throw new StripeDemoError(errors[firstField] as string, "invalid_card", { field: firstField });
  }

  const digits = digitsOnly(card.number);
  const decline = DECLINE_CARDS[digits];
  if (decline) {
    throw new StripeDemoError(decline.message, "card_declined", { declineCode: decline.declineCode });
  }

  return {
    paymentIntent: { ...intent, status: "succeeded" },
    last4: digits.slice(-4),
    brand: cardBrand(digits),
  };
}
