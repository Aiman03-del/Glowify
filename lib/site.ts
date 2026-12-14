// Single place to edit store details. The shop owner changes values here only.
export const site = {
  name: "Glowify",
  tagline: "Gentle skincare for a natural glow",
  url: "https://glowify-phi.vercel.app",
  email: "support@glowify.com",
  // TODO(owner): replace with the real shop WhatsApp number (country code, digits only).
  whatsapp: "8801700000000",
  whatsappDisplay: "+880 1700-000000",
  address: "Dhaka, Bangladesh",
  hours: "Sat–Thu, 10am–8pm",
  currency: "$",
  freeShippingThreshold: 50,
  delivery: {
    insideDhaka: 1.5, // shown as delivery charge in store currency
    outsideDhaka: 3,
    express: 5,
  },
  promoCodes: {
    GLOW10: { percent: 10, label: "10% off your first order" },
    WELCOME15: { percent: 15, label: "15% welcome offer" },
  } as Record<string, { percent: number; label: string }>,
  // Manual mobile-banking details shown at checkout until a payment gateway is connected.
  // TODO(owner): replace with the real merchant numbers.
  mobileBanking: {
    bkash: "01700-000000",
    nagad: "01700-000000",
  },
  social: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
  },
};

export function formatPrice(value: number): string {
  return `${site.currency}${value.toFixed(2).replace(/\.00$/, "")}`;
}

// Firebase project: glowify-1e00b (config via NEXT_PUBLIC_FIREBASE_* env vars).
