import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { formatPrice, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about Glowify delivery, payment, returns, order tracking and choosing the right skincare products.",
};

const GROUPS: { title: string; items: { q: string; a: string }[] }[] = [
  {
    title: "Orders & delivery",
    items: [
      {
        q: "How much does delivery cost?",
        a: `Inside Dhaka ${formatPrice(site.delivery.insideDhaka)}, outside Dhaka ${formatPrice(site.delivery.outsideDhaka)}, and express delivery ${formatPrice(site.delivery.express)}. Orders of $${site.freeShippingThreshold} or more ship free, anywhere in Bangladesh.`,
      },
      {
        q: "How long will my order take?",
        a: "Orders placed before 4pm are usually dispatched the same working day. Inside Dhaka, delivery takes 1–2 working days; outside Dhaka, 2–4 working days. Express orders inside Dhaka arrive the next working day. We dispatch Saturday to Thursday.",
      },
      {
        q: "How do I track my order?",
        a: "Use our Track Order page with the order ID from your confirmation — it starts with GLW-. We also message you on WhatsApp when your parcel is handed to the courier.",
      },
      {
        q: "Can I change or cancel my order?",
        a: `Yes, as long as it has not been dispatched. Message us on WhatsApp (${site.whatsappDisplay}) or email ${site.email} with your order ID and we will update or cancel it and refund any payment made.`,
      },
    ],
  },
  {
    title: "Payment",
    items: [
      {
        q: "Which payment methods do you accept?",
        a: "Cash on delivery anywhere in Bangladesh, bKash, Nagad, and Visa or Mastercard at checkout. For cash on delivery, please keep the amount ready for the courier — they cannot always break large notes.",
      },
      {
        q: "How do promo codes work?",
        a: "Enter your code in the cart before checkout and the discount applies immediately. New customers can use GLOW10 for 10% off. One code per order, and codes cannot be combined with other offers.",
      },
    ],
  },
  {
    title: "Returns & problems",
    items: [
      {
        q: "What is your return policy?",
        a: "Unopened products in their original packaging can be returned within 30 days for a refund or exchange. For hygiene reasons we cannot accept opened skincare unless it arrived damaged or faulty.",
      },
      {
        q: "My product arrived damaged or wrong. What now?",
        a: "Tell us within 48 hours of delivery with a photo, on WhatsApp or email. We will send a replacement free of charge or refund you in full — your choice — and cover any return shipping.",
      },
      {
        q: "How long do refunds take?",
        a: "Once we receive and check a return, refunds are processed within 3–5 working days to your original payment method, or to your bKash/Nagad number for cash-on-delivery orders.",
      },
    ],
  },
  {
    title: "Products & skin advice",
    items: [
      {
        q: "Which products are right for my skin?",
        a: "Take our 1-minute Skin Quiz for a routine matched to your skin type and concerns. You can also shop by concern on the homepage, or message us a photo of your current routine for personal advice.",
      },
      {
        q: "Are Glowify products cruelty-free?",
        a: "Yes. None of our formulas or ingredients are tested on animals, and every product page lists the full ingredient list so you can check exactly what you are putting on your skin.",
      },
      {
        q: "I have sensitive skin. Where should I start?",
        a: "Start simple: Gentle Foam Cleanser, Ceramide Barrier Moisturizer and Daily Shield Sunscreen SPF 50. Patch test new products on your jawline for a few days, and introduce one new active at a time.",
      },
      {
        q: "How long before I see results?",
        a: "Hydration improves within days. Dark spots, texture and tone need 6–12 weeks of consistent use — that is how long skin renewal takes. Our blog explains honest timelines for each ingredient.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-sm font-bold uppercase tracking-wider text-pink-800">Help centre</p>
      <h1 className="mt-1 font-display text-4xl font-bold text-pink-950 sm:text-5xl">Frequently asked questions</h1>
      <p className="mt-3 leading-relaxed text-gray-700">
        Everything about ordering, delivery, payment and returns. Still stuck?{" "}
        <Link href="/contact" className="font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
          Contact us
        </Link>{" "}
        — we reply {site.hours.toLowerCase()}.
      </p>

      {GROUPS.map((group) => (
        <section key={group.title} aria-label={group.title} className="mt-10">
          <h2 className="font-display text-2xl font-bold text-pink-950">{group.title}</h2>
          <div className="mt-4 divide-y divide-pink-100 rounded-3xl border border-pink-100 bg-white shadow-sm">
            {group.items.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 font-semibold text-pink-950 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700 [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-pink-700 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="px-6 pb-5 leading-relaxed text-gray-700">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}

      <p className="mt-10 text-sm text-gray-500">Last updated: 14 December 2026</p>
    </main>
  );
}
