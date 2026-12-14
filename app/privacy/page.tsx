import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Glowify collects, uses and protects your personal information when you shop with us.",
};

const SECTIONS: { title: string; paragraphs: string[] }[] = [
  {
    title: "What we collect",
    paragraphs: [
      "When you place an order, we collect your name, delivery address, phone number and email address — the details needed to deliver your parcel and keep you updated. If you create an account, we store your sign-in details securely with our authentication provider. If you join our newsletter, we store your email address for that purpose only.",
      "When you browse the store, we collect basic, anonymous usage information such as pages visited and products viewed, so we can understand what customers find useful and fix what they do not.",
    ],
  },
  {
    title: "How we use it",
    paragraphs: [
      "We use your information to process and deliver orders, send order confirmations and delivery updates, handle returns and refunds, and answer your messages. With your permission, we also send our newsletter and occasional offers — every email includes an unsubscribe link, and unsubscribing takes effect immediately.",
      "We never sell your personal information. We do not share it with advertisers.",
    ],
  },
  {
    title: "Who we share it with",
    paragraphs: [
      "We share only what is necessary with the partners who make your order happen: our courier partner receives your name, address and phone number to deliver your parcel; payment providers process card, bKash and Nagad payments on their own secure systems — we never see or store your full card number or mobile banking PIN.",
    ],
  },
  {
    title: "Cookies and local storage",
    paragraphs: [
      "We use cookies and browser local storage to remember your cart, wishlist, comparison list and sign-in session, and to measure site traffic in aggregate. You can clear these at any time in your browser settings; the store will still work, though your cart will empty.",
    ],
  },
  {
    title: "Your rights",
    paragraphs: [
      `You can ask us at any time what personal information we hold about you, ask us to correct it, or ask us to delete it. Email ${site.email} from the address you ordered with and we will respond within 7 working days. Deleting your account does not affect records we must keep for tax and accounting purposes, which we retain only as long as the law requires.`,
    ],
  },
  {
    title: "Keeping it safe",
    paragraphs: [
      "Access to customer information is limited to the small Glowify team members who need it to fulfil orders and support customers. Our store runs over encrypted connections, and payment details are handled entirely by our payment providers.",
    ],
  },
  {
    title: "Changes to this policy",
    paragraphs: [
      "If we change how we handle personal information, we will update this page and the date below. For significant changes, we will also notify account holders by email.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-sm font-bold uppercase tracking-wider text-pink-800">Legal</p>
      <h1 className="mt-1 font-display text-4xl font-bold text-pink-950 sm:text-5xl">Privacy policy</h1>
      <p className="mt-3 leading-relaxed text-gray-700">
        Your trust matters more than your data. This policy explains, in plain language, what
        Glowify collects, why, and the choices you have.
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
      <p className="mt-12 leading-relaxed text-gray-700">
        Questions about privacy? Email{" "}
        <a href={`mailto:${site.email}`} className="font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
          {site.email}
        </a>{" "}
        or write to Glowify, {site.address}.
      </p>
      <p className="mt-8 text-sm text-gray-500">Last updated: 14 December 2026</p>
    </main>
  );
}
