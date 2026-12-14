"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Banknote,
  Check,
  Copy,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
} from "lucide-react";

import { useCart } from "@/context/CartContext";
import { useAuthUser } from "@/components/auth/AuthShell";
import { formatPrice, site } from "@/lib/site";
import { makeOrderId, saveOrder, type Order } from "@/lib/orders";
import { saveOrderToDb } from "@/lib/db";
import {
  confirmCardPayment,
  createPaymentIntent,
  formatCardNumber,
  formatExpiry,
  validateCard,
  StripeDemoError,
  TEST_CARD_HINT,
  type CardDetails,
} from "@/lib/stripeDemo";
import OrderSummary, {
  DELIVERY_OPTIONS,
  deliveryChargeFor,
  deliveryOption,
  orderTotals,
  type DeliveryMethod,
} from "./OrderSummary";
import { addAddress, loadAddresses, type SavedAddress } from "./addresses";
import { cn } from "@/lib/utils";

type PaymentMethod = "cod" | "bkash" | "nagad" | "card";

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cod: "Cash on Delivery",
  bkash: "bKash",
  nagad: "Nagad",
  card: "Card (Stripe test mode)",
};

type Fields = {
  name: string;
  email: string;
  phone: string;
  city: string;
  area: string;
  address: string;
  note: string;
  txnId: string;
};

// "cardName" is kept separate from the customer's "name" field.
type ErrorKey = keyof Fields | "number" | "expiry" | "cvc" | "cardName";
type Errors = Partial<Record<ErrorKey, string>>;

const FIELD_ORDER: ErrorKey[] = [
  "name",
  "email",
  "phone",
  "city",
  "area",
  "address",
  "txnId",
  "number",
  "expiry",
  "cvc",
  "cardName",
];

function isValidPhone(raw: string): boolean {
  const value = raw.replace(/[\s\-()]/g, "");
  // Bangladesh mobile: 01XXXXXXXXX, 8801XXXXXXXXX or +8801XXXXXXXXX
  if (/^(\+880|880|0)1[3-9]\d{8}$/.test(value)) return true;
  // Other international numbers in +country-code form
  return /^\+[1-9]\d{9,14}$/.test(value);
}

function validate(fields: Fields, payment: PaymentMethod, card: CardDetails): Errors {
  const errors: Errors = {};
  if (!fields.name.trim()) errors.name = "Enter your full name.";
  if (!fields.email.trim()) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim()))
    errors.email = "That email address doesn't look right.";
  if (!fields.phone.trim()) errors.phone = "Enter your mobile number.";
  else if (!isValidPhone(fields.phone))
    errors.phone = "Enter a valid mobile number, e.g. 01712-345678.";
  if (!fields.city.trim()) errors.city = "Enter your city.";
  if (!fields.area.trim()) errors.area = "Enter your area / thana.";
  if (!fields.address.trim()) errors.address = "Enter your full delivery address.";
  else if (fields.address.trim().length < 8)
    errors.address = "Please add a little more detail (house, road, landmark).";

  if (payment === "bkash" || payment === "nagad") {
    const txn = fields.txnId.trim();
    if (!txn) errors.txnId = `Enter the ${PAYMENT_LABELS[payment]} transaction ID from your payment.`;
    else if (!/^[A-Za-z0-9]{6,20}$/.test(txn))
      errors.txnId = "Transaction IDs are 6–20 letters/numbers, no spaces.";
  }

  if (payment === "card") {
    const cardErrors = validateCard(card);
    if (cardErrors.number) errors.number = cardErrors.number;
    if (cardErrors.expiry) errors.expiry = cardErrors.expiry;
    if (cardErrors.cvc) errors.cvc = cardErrors.cvc;
    if (cardErrors.name) errors.cardName = cardErrors.name;
  }
  return errors;
}

/* ------------------------------------------------------------------ */

function TextField({
  id,
  label,
  error,
  hint,
  children,
  className,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium text-gray-800">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-gray-500">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClass = (error?: string) =>
  cn(
    "w-full rounded-xl border bg-white px-4 py-2.5 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2",
    error
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-gray-300 focus:border-pink-500 focus:ring-pink-100",
  );

function RadioCard({
  name,
  value,
  checked,
  onChange,
  title,
  detail,
  trailing,
  icon,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  detail?: string;
  trailing?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  const id = `${name}-${value}`;
  return (
    <div
      className={cn(
        "rounded-2xl border transition",
        checked ? "border-pink-600 bg-pink-50/60 ring-1 ring-pink-600" : "border-gray-200 bg-white",
      )}
    >
      <label htmlFor={id} className="flex cursor-pointer items-center gap-3 px-4 py-3.5">
        <input
          id={id}
          type="radio"
          name={name}
          value={value}
          checked={checked}
          onChange={onChange}
          className="h-4 w-4 shrink-0 accent-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
        />
        {icon ? <span className="shrink-0 text-pink-700">{icon}</span> : null}
        <span className="min-w-0 flex-1">
          <span className="block font-medium text-gray-900">{title}</span>
          {detail ? <span className="block text-sm text-gray-500">{detail}</span> : null}
        </span>
        {trailing ? <span className="shrink-0 font-semibold text-gray-900">{trailing}</span> : null}
      </label>
      {checked && children ? <div className="px-4 pb-4 pt-1">{children}</div> : null}
    </div>
  );
}

function CopyNumber({ number, label }: { number: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex items-center gap-2">
      <span className="font-mono text-base font-semibold tracking-wide text-gray-900">{number}</span>
      <button
        type="button"
        aria-label={`Copy ${label} number`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(number.replace(/[^\d+]/g, ""));
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            setCopied(false);
          }
        }}
        className="inline-flex items-center gap-1 rounded-full border border-pink-200 bg-white px-2.5 py-1 text-xs font-medium text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
      >
        {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
        {copied ? "Copied" : "Copy"}
      </button>
    </span>
  );
}

/* ------------------------------------------------------------------ */

export default function CheckoutForm() {
  const router = useRouter();
  const { cart, subtotal, discount, promoCode, clearCart } = useCart();
  const user = useAuthUser();

  const [fields, setFields] = useState<Fields>({
    name: "",
    email: "",
    phone: "",
    city: "",
    area: "",
    address: "",
    note: "",
    txnId: "",
  });
  const [card, setCard] = useState<CardDetails>({ number: "", expiry: "", cvc: "", name: "" });
  const [delivery, setDelivery] = useState<DeliveryMethod>("inside-dhaka");
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [errors, setErrors] = useState<Errors>({});
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [saveThisAddress, setSaveThisAddress] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const prefilled = useRef(false);

  const { afterDiscount, deliveryCharge, total } = useMemo(
    () => orderTotals(subtotal, discount, delivery),
    [subtotal, discount, delivery],
  );

  useEffect(() => {
    setSavedAddresses(loadAddresses());
  }, []);

  // Prefill name/email (and card name) from the Google profile, once.
  useEffect(() => {
    if (!user || prefilled.current) return;
    prefilled.current = true;
    setFields((prev) => ({
      ...prev,
      name: prev.name || user.displayName || "",
      email: prev.email || user.email || "",
    }));
    setCard((prev) => ({ ...prev, name: prev.name || user.displayName || "" }));
  }, [user]);

  function setField(key: keyof Fields, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function setCardField(key: keyof CardDetails, value: string) {
    setCard((prev) => ({ ...prev, [key]: value }));
    const errorKey: ErrorKey = key === "name" ? "cardName" : key;
    setErrors((prev) => ({ ...prev, [errorKey]: undefined }));
    setPaymentError(null);
  }

  function applySavedAddress(id: string) {
    const found = savedAddresses.find((a) => a.id === id);
    if (!found) return;
    setFields((prev) => ({
      ...prev,
      name: found.name || prev.name,
      phone: found.phone || prev.phone,
      city: found.city,
      area: found.area,
      address: found.address,
    }));
    setErrors({});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (processing) return;
    setPaymentError(null);

    const nextErrors = validate(fields, payment, card);
    setErrors(nextErrors);
    const firstError = FIELD_ORDER.find((key) => nextErrors[key]);
    if (firstError) {
      document.getElementById(`checkout-${firstError}`)?.focus();
      return;
    }

    setProcessing(true);
    let paymentNote: string | undefined;

    try {
      if (payment === "card") {
        const intent = await createPaymentIntent(total);
        const result = await confirmCardPayment(intent, card);
        paymentNote = `${result.brand} •••• ${result.last4} · ${result.paymentIntent.id}`;
      } else if (payment === "bkash" || payment === "nagad") {
        paymentNote = `Transaction ID: ${fields.txnId.trim().toUpperCase()}`;
      }
    } catch (err) {
      setProcessing(false);
      if (err instanceof StripeDemoError && err.field) {
        const errorKey: ErrorKey = err.field === "name" ? "cardName" : err.field;
        setErrors((prev) => ({ ...prev, [errorKey]: err.message }));
        document.getElementById(`checkout-${errorKey}`)?.focus();
      } else {
        setPaymentError(
          err instanceof Error ? err.message : "Payment couldn't be completed. Please try again.",
        );
        document.getElementById("checkout-payment-error")?.focus();
      }
      return;
    }

    const order: Order = {
      id: makeOrderId(),
      createdAt: new Date().toISOString(),
      items: cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        options: item.options,
        image: item.image || item.images?.[0],
      })),
      subtotal: +subtotal.toFixed(2),
      discount: +discount.toFixed(2),
      deliveryCharge,
      total,
      promoCode: promoCode ?? undefined,
      customer: {
        name: fields.name.trim(),
        email: fields.email.trim(),
        phone: fields.phone.trim(),
        city: fields.city.trim(),
        area: fields.area.trim(),
        address: fields.address.trim(),
        note: fields.note.trim() || undefined,
      },
      deliveryMethod: deliveryOption(delivery).label,
      paymentMethod: PAYMENT_LABELS[payment],
      paymentNote,
      status: "Pending",
    };

    saveOrder(order);
    await saveOrderToDb(order);
    if (saveThisAddress) {
      addAddress({
        label: fields.area.trim() || "Home",
        name: fields.name.trim(),
        phone: fields.phone.trim(),
        city: fields.city.trim(),
        area: fields.area.trim(),
        address: fields.address.trim(),
      });
    }
    setPlaced(true);
    clearCart();
    router.push(`/order-confirmation?id=${encodeURIComponent(order.id)}`);
  }

  if (placed) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center text-center" role="status">
        <Loader2 className="h-8 w-8 animate-spin text-pink-700" aria-hidden="true" />
        <p className="mt-3 font-medium text-gray-800">Order placed — taking you to your confirmation…</p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-pink-50">
          <ShoppingBag className="h-8 w-8 text-pink-700" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-gray-900">Your cart is empty</h2>
        <p className="mt-1 text-sm text-gray-500">
          Add something you love first, then come back to check out.
        </p>
        <Link
          href="/products"
          className="mt-6 rounded-full bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-8">
        {user ? (
          <p className="rounded-2xl border border-pink-100 bg-pink-50/60 px-4 py-3 text-sm text-pink-900">
            Signed in as <strong>{user.displayName || user.email}</strong> — we&rsquo;ve filled in your
            name and email. You can still change them below.
          </p>
        ) : (
          <p className="rounded-2xl border border-pink-100 bg-pink-50/60 px-4 py-3 text-sm text-pink-900">
            Checking out as a guest — no account needed.{" "}
            <Link
              href="/sign-in?next=/checkout"
              className="font-semibold text-pink-700 underline-offset-2 hover:underline"
            >
              Sign in with Google
            </Link>{" "}
            if you&rsquo;d like your details filled in.
          </p>
        )}

        {/* Contact + delivery address */}
        <section aria-labelledby="checkout-details-heading" className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
          <h2 id="checkout-details-heading" className="text-lg font-semibold text-gray-900">
            Delivery details
          </h2>

          {savedAddresses.length > 0 ? (
            <div className="mt-4">
              <label htmlFor="checkout-saved-address" className="text-sm font-medium text-gray-800">
                Use a saved address
              </label>
              <select
                id="checkout-saved-address"
                defaultValue=""
                onChange={(e) => applySavedAddress(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-base focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-100"
              >
                <option value="" disabled>
                  Choose a saved address…
                </option>
                {savedAddresses.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label} — {a.address}, {a.area}, {a.city}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextField id="checkout-name" label="Full name" error={errors.name}>
              <input
                id="checkout-name"
                type="text"
                autoComplete="name"
                value={fields.name}
                onChange={(e) => setField("name", e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "checkout-name-error" : undefined}
                placeholder="Your name"
                className={inputClass(errors.name)}
              />
            </TextField>
            <TextField id="checkout-email" label="Email address" error={errors.email}>
              <input
                id="checkout-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={fields.email}
                onChange={(e) => setField("email", e.target.value)}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "checkout-email-error" : undefined}
                placeholder="you@example.com"
                className={inputClass(errors.email)}
              />
            </TextField>
            <TextField
              id="checkout-phone"
              label="Mobile number"
              error={errors.phone}
              hint="We'll call this number to confirm your order."
              className="sm:col-span-2"
            >
              <input
                id="checkout-phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={fields.phone}
                onChange={(e) => setField("phone", e.target.value)}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "checkout-phone-error" : "checkout-phone-hint"}
                placeholder="01712-345678"
                className={inputClass(errors.phone)}
              />
            </TextField>
            <TextField id="checkout-city" label="City" error={errors.city}>
              <input
                id="checkout-city"
                type="text"
                autoComplete="address-level2"
                value={fields.city}
                onChange={(e) => setField("city", e.target.value)}
                aria-invalid={!!errors.city}
                aria-describedby={errors.city ? "checkout-city-error" : undefined}
                placeholder="Dhaka"
                className={inputClass(errors.city)}
              />
            </TextField>
            <TextField id="checkout-area" label="Area / thana" error={errors.area}>
              <input
                id="checkout-area"
                type="text"
                autoComplete="address-level3"
                value={fields.area}
                onChange={(e) => setField("area", e.target.value)}
                aria-invalid={!!errors.area}
                aria-describedby={errors.area ? "checkout-area-error" : undefined}
                placeholder="Mirpur"
                className={inputClass(errors.area)}
              />
            </TextField>
            <TextField id="checkout-address" label="Full address" error={errors.address} className="sm:col-span-2">
              <textarea
                id="checkout-address"
                autoComplete="street-address"
                rows={2}
                value={fields.address}
                onChange={(e) => setField("address", e.target.value)}
                aria-invalid={!!errors.address}
                aria-describedby={errors.address ? "checkout-address-error" : undefined}
                placeholder="House, road, block, landmark…"
                className={inputClass(errors.address)}
              />
            </TextField>
            <TextField id="checkout-note" label="Order note (optional)" className="sm:col-span-2">
              <textarea
                id="checkout-note"
                rows={2}
                value={fields.note}
                onChange={(e) => setField("note", e.target.value)}
                placeholder="Anything we should know? Preferred delivery time, gift message…"
                className={inputClass()}
              />
            </TextField>
          </div>

          <label htmlFor="checkout-save-address" className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm text-gray-700">
            <input
              id="checkout-save-address"
              type="checkbox"
              checked={saveThisAddress}
              onChange={(e) => setSaveThisAddress(e.target.checked)}
              className="h-4 w-4 accent-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
            />
            Save this address on this device for next time
          </label>
        </section>

        {/* Delivery method */}
        <section aria-labelledby="checkout-delivery-heading" className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
          <h2 id="checkout-delivery-heading" className="text-lg font-semibold text-gray-900">
            Delivery method
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Standard delivery is free on orders of {formatPrice(site.freeShippingThreshold)} or
            more (after discount). Express is always {formatPrice(site.delivery.express)}.
          </p>
          <fieldset className="mt-4 space-y-3">
            <legend className="sr-only">Choose a delivery method</legend>
            {DELIVERY_OPTIONS.map((option) => {
              const charge = deliveryChargeFor(option.id, afterDiscount);
              return (
                <RadioCard
                  key={option.id}
                  name="delivery"
                  value={option.id}
                  checked={delivery === option.id}
                  onChange={() => setDelivery(option.id)}
                  title={option.label}
                  detail={option.detail}
                  trailing={
                    charge === 0 ? (
                      <span className="text-emerald-700">
                        Free{" "}
                        <span className="font-normal text-gray-400 line-through">
                          {formatPrice(option.charge)}
                        </span>
                      </span>
                    ) : (
                      formatPrice(charge)
                    )
                  }
                />
              );
            })}
          </fieldset>
        </section>

        {/* Payment method */}
        <section aria-labelledby="checkout-payment-heading" className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
          <h2 id="checkout-payment-heading" className="text-lg font-semibold text-gray-900">
            Payment method
          </h2>

          {paymentError ? (
            <p
              id="checkout-payment-error"
              role="alert"
              tabIndex={-1}
              className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 focus:outline-none"
            >
              {paymentError}
            </p>
          ) : null}

          <fieldset className="mt-4 space-y-3">
            <legend className="sr-only">Choose a payment method</legend>

            <RadioCard
              name="payment"
              value="cod"
              checked={payment === "cod"}
              onChange={() => setPayment("cod")}
              title="Cash on Delivery"
              detail="Pay in cash when your parcel arrives"
              icon={<Banknote className="h-5 w-5" aria-hidden="true" />}
            >
              <p className="text-sm text-gray-600">
                Please keep <strong>{formatPrice(total)}</strong> ready for the delivery rider.
                We&rsquo;ll call {fields.phone.trim() ? <strong>{fields.phone.trim()}</strong> : "your number"}{" "}
                to confirm before dispatch.
              </p>
            </RadioCard>

            {(["bkash", "nagad"] as const).map((method) => (
              <RadioCard
                key={method}
                name="payment"
                value={method}
                checked={payment === method}
                onChange={() => setPayment(method)}
                title={PAYMENT_LABELS[method]}
                detail={`Send money to our ${PAYMENT_LABELS[method]} number, then enter the transaction ID`}
                icon={<Smartphone className="h-5 w-5" aria-hidden="true" />}
              >
                <div className="space-y-3 text-sm text-gray-600">
                  <p>
                    Send <strong>{formatPrice(total)}</strong> to our {PAYMENT_LABELS[method]}{" "}
                    number:
                  </p>
                  <CopyNumber number={site.mobileBanking[method]} label={PAYMENT_LABELS[method]} />
                  <TextField
                    id="checkout-txnId"
                    label={`${PAYMENT_LABELS[method]} transaction ID`}
                    error={errors.txnId}
                    hint="You'll find it in the confirmation SMS / app history after sending."
                  >
                    <input
                      id="checkout-txnId"
                      type="text"
                      autoComplete="off"
                      value={fields.txnId}
                      onChange={(e) => setField("txnId", e.target.value.toUpperCase())}
                      aria-invalid={!!errors.txnId}
                      aria-describedby={errors.txnId ? "checkout-txnId-error" : "checkout-txnId-hint"}
                      placeholder="e.g. 9HX7K2LM4P"
                      className={cn(inputClass(errors.txnId), "uppercase")}
                    />
                  </TextField>
                  <p className="text-xs text-gray-500">
                    We verify the transaction before dispatch and call you if anything doesn&rsquo;t
                    match.
                  </p>
                </div>
              </RadioCard>
            ))}

            <RadioCard
              name="payment"
              value="card"
              checked={payment === "card"}
              onChange={() => setPayment("card")}
              title="Card payment (Stripe test mode — no real charge)"
              detail="Visa, Mastercard and more, via Stripe"
              icon={<CreditCard className="h-5 w-5" aria-hidden="true" />}
            >
              <div className="space-y-4">
                <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Card payments are in Stripe test mode while we finish setting up —{" "}
                    <strong>no real charge</strong> will be made. {TEST_CARD_HINT}.
                  </span>
                </p>
                <TextField id="checkout-number" label="Card number" error={errors.number}>
                  <div className="relative">
                    <input
                      id="checkout-number"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      value={card.number}
                      onChange={(e) => setCardField("number", formatCardNumber(e.target.value))}
                      aria-invalid={!!errors.number}
                      aria-describedby={errors.number ? "checkout-number-error" : undefined}
                      placeholder="4242 4242 4242 4242"
                      className={cn(inputClass(errors.number), "pr-11 font-mono tracking-wide")}
                    />
                    <CreditCard
                      className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />
                  </div>
                </TextField>
                <div className="grid grid-cols-2 gap-4">
                  <TextField id="checkout-expiry" label="Expiry (MM/YY)" error={errors.expiry}>
                    <input
                      id="checkout-expiry"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      value={card.expiry}
                      onChange={(e) => setCardField("expiry", formatExpiry(e.target.value))}
                      aria-invalid={!!errors.expiry}
                      aria-describedby={errors.expiry ? "checkout-expiry-error" : undefined}
                      placeholder="12/28"
                      className={cn(inputClass(errors.expiry), "font-mono")}
                    />
                  </TextField>
                  <TextField id="checkout-cvc" label="CVC" error={errors.cvc}>
                    <input
                      id="checkout-cvc"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      value={card.cvc}
                      onChange={(e) =>
                        setCardField("cvc", e.target.value.replace(/\D/g, "").slice(0, 4))
                      }
                      aria-invalid={!!errors.cvc}
                      aria-describedby={errors.cvc ? "checkout-cvc-error" : undefined}
                      placeholder="123"
                      className={cn(inputClass(errors.cvc), "font-mono")}
                    />
                  </TextField>
                </div>
                <TextField id="checkout-cardName" label="Name on card" error={errors.cardName}>
                  <input
                    id="checkout-cardName"
                    type="text"
                    autoComplete="cc-name"
                    value={card.name}
                    onChange={(e) => setCardField("name", e.target.value)}
                    aria-invalid={!!errors.cardName}
                    aria-describedby={errors.cardName ? "checkout-cardName-error" : undefined}
                    placeholder="Name printed on the card"
                    className={inputClass(errors.cardName)}
                  />
                </TextField>
              </div>
            </RadioCard>
          </fieldset>

          <button
            type="submit"
            disabled={processing}
            aria-busy={processing}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-pink-700 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {processing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                {payment === "card" ? "Processing payment…" : "Placing your order…"}
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                {payment === "card"
                  ? `Pay ${formatPrice(total)} (test mode)`
                  : `Place order · ${formatPrice(total)}`}
              </>
            )}
          </button>
          <p className="mt-3 text-center text-xs text-gray-500">
            By placing this order you agree to our terms. Need help? Call or WhatsApp{" "}
            {site.whatsappDisplay} ({site.hours}).
          </p>
        </section>
      </div>

      <OrderSummary deliveryMethod={delivery} />
    </form>
  );
}
