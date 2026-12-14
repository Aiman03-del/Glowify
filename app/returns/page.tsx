import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Returns & Refunds",
  description:
    "Glowify returns: 30 days on unopened products, free replacement for damaged or wrong items, refunds within 3–5 working days.",
};

const SECTIONS: { title: string; paragraphs: string[] }[] = [
  {
    title: "30-day returns on unopened products",
    paragraphs: [
      "Changed your mind, or ordered the wrong shade of routine? Unopened products in their original packaging can be returned within 30 days of delivery for a full refund or an exchange. The product seal must be intact — for hygiene and safety, we cannot resell opened skincare.",
      "To start a return, message us on WhatsApp or email with your order ID and the item you want to return. We will confirm the return address and the simplest courier option. Return shipping for change-of-mind returns is at your cost; we recommend a tracked service, as we can only refund items that reach us.",
    ],
  },
  {
    title: "Damaged, faulty or wrong items",
    paragraphs: [
      "If anything arrives damaged, leaking, faulty or different from what you ordered, tell us within 48 hours of delivery with a clear photo. You choose: a free replacement sent straight away, or a full refund including delivery charges. We cover return shipping in these cases — you should never pay for our mistake.",
      "The same applies if a product causes a genuine adverse reaction when used as directed. Stop using it, tell us what happened, and we will refund or exchange it while we look into the batch.",
    ],
  },
  {
    title: "How refunds are paid",
    paragraphs: [
      "Once your return reaches us and passes a quick check, refunds are processed within 3–5 working days. Card, bKash and Nagad payments are refunded to the original payment method. Cash-on-delivery orders are refunded to your bKash or Nagad number — we will ask for it when you contact us.",
      "Delivery charges are refunded only when the return is due to our error (damaged, faulty or wrong item). For change-of-mind returns, the original delivery charge is not refundable.",
    ],
  },
  {
    title: "Exchanges",
    paragraphs: [
      "Prefer a different product? Tell us which one when you arrange the return. If there is a price difference, we will either refund the difference or send a payment link for the extra amount, and dispatch the exchange as soon as your return arrives.",
    ],
  },
];

export default function ReturnsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-sm font-bold uppercase tracking-wider text-pink-800">Help centre</p>
      <h1 className="mt-1 font-display text-4xl font-bold text-pink-950 sm:text-5xl">Returns &amp; refunds</h1>
      <p className="mt-3 leading-relaxed text-gray-700">
        We want you to shop with confidence. If something is not right, we will make it right —
        here is exactly how.
      </p>
      <div className="mt-10 space-y-10">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="font-display text-2xl font-bold text-pink-950">{s.title}</h2>
            {s.paragraphs.map((p) => (
              <p key={p.slice(0, 32)} className="mt-3 leading-relaxed text-gray-700">{p}</p>
            ))}
          </section>
        ))}
      </div>
      <div className="mt-12 rounded-3xl bg-[#fff5f8] p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-pink-950">Start a return</h2>
        <p className="mt-2 leading-relaxed text-gray-700">
          Message us on{" "}
          <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
            WhatsApp {site.whatsappDisplay}
          </a>{" "}
          or email{" "}
          <a href={`mailto:${site.email}`} className="font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
            {site.email}
          </a>{" "}
          with your order ID. We reply {site.hours.toLowerCase()}.
        </p>
      </div>
      <p className="mt-10 text-sm text-gray-500">Last updated: 14 December 2026</p>
    </main>
  );
}
