import type { Metadata } from "next";
import Link from "next/link";
import { formatPrice, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that apply when you shop at Glowify — ordering, pricing, payment, delivery, returns and product use.",
};

export default function TermsPage() {
  const sections: { title: string; body: React.ReactNode }[] = [
    {
      title: "Shopping with Glowify",
      body: (
        <>
          <p>
            By placing an order on this store you agree to these terms. Glowify sells skincare
            products for personal use within Bangladesh. You must provide accurate contact and
            delivery details so we can fulfil your order; orders with unreachable phone numbers
            may be cancelled after reasonable attempts to contact you.
          </p>
        </>
      ),
    },
    {
      title: "Prices and offers",
      body: (
        <>
          <p>
            All prices are shown in US dollars and include applicable taxes unless stated
            otherwise. Delivery charges are shown at checkout before you confirm: inside Dhaka{" "}
            {formatPrice(site.delivery.insideDhaka)}, outside Dhaka {formatPrice(site.delivery.outsideDhaka)},
            express {formatPrice(site.delivery.express)}, and free on orders over ${site.freeShippingThreshold}.
          </p>
          <p>
            Promo codes apply to the product subtotal, one code per order, and cannot be
            combined with other offers or applied after an order is placed. If a pricing error
            occurs, we will contact you before dispatch and you may cancel for a full refund.
          </p>
        </>
      ),
    },
    {
      title: "Payment",
      body: (
        <>
          <p>
            We accept cash on delivery, bKash, Nagad, and Visa and Mastercard. Card and mobile
            banking payments are processed by our payment providers on their secure systems;
            Glowify never stores your full card number or mobile banking PIN. Your order is
            confirmed once payment is received, or — for cash on delivery — once we confirm
            your order by phone or WhatsApp.
          </p>
        </>
      ),
    },
    {
      title: "Delivery",
      body: (
        <>
          <p>
            Delivery estimates are given on our{" "}
            <Link href="/shipping" className="font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
              Shipping &amp; Delivery
            </Link>{" "}
            page. Estimates are not guarantees; weather and public holidays can cause delays.
            Risk in the products passes to you on delivery. Please inspect your parcel on
            arrival and report damage within 48 hours.
          </p>
        </>
      ),
    },
    {
      title: "Returns and refunds",
      body: (
        <>
          <p>
            Unopened products can be returned within 30 days. Damaged, faulty or incorrect
            items are replaced or refunded in full, including delivery charges. Full details
            are on our{" "}
            <Link href="/returns" className="font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
              Returns &amp; Refunds
            </Link>{" "}
            page, which forms part of these terms.
          </p>
        </>
      ),
    },
    {
      title: "Using our products",
      body: (
        <>
          <p>
            Follow the usage instructions on each product. Patch test new products before full
            use, especially if your skin is sensitive, and stop using a product if irritation
            occurs. Our products are cosmetics, not medicines, and are not intended to
            diagnose, treat or cure any medical condition. If you have a skin condition or
            concerns about ingredients during pregnancy, please consult a dermatologist.
          </p>
        </>
      ),
    },
    {
      title: "Accounts",
      body: (
        <>
          <p>
            You are responsible for activity under your account and for keeping your sign-in
            secure. Tell us immediately if you suspect unauthorised use. We may suspend
            accounts used for fraud, abuse of offers, or repeated refused deliveries.
          </p>
        </>
      ),
    },
    {
      title: "Liability",
      body: (
        <>
          <p>
            Nothing in these terms limits liability that cannot be limited by law. Subject to
            that, our liability for any order is limited to the amount you paid for it. We are
            not liable for delays or failures caused by events outside our reasonable control.
          </p>
        </>
      ),
    },
    {
      title: "Changes and governing law",
      body: (
        <>
          <p>
            We may update these terms from time to time; the version on this page when you
            order is the version that applies to that order. These terms are governed by the
            laws of Bangladesh.
          </p>
        </>
      ),
    },
  ];

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-sm font-bold uppercase tracking-wider text-pink-800">Legal</p>
      <h1 className="mt-1 font-display text-4xl font-bold text-pink-950 sm:text-5xl">Terms of service</h1>
      <p className="mt-3 leading-relaxed text-gray-700">
        The agreement between you and Glowify when you shop with us — written to be read, not
        to hide behind.
      </p>
      <div className="mt-10 space-y-10">
        {sections.map((s) => (
          <section key={s.title} className="[&_p]:mt-3 [&_p]:leading-relaxed [&_p]:text-gray-700">
            <h2 className="font-display text-2xl font-bold text-pink-950">{s.title}</h2>
            {s.body}
          </section>
        ))}
      </div>
      <p className="mt-12 leading-relaxed text-gray-700">
        Questions about these terms? Email{" "}
        <a href={`mailto:${site.email}`} className="font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
          {site.email}
        </a>{" "}
        or write to Glowify, {site.address}.
      </p>
      <p className="mt-8 text-sm text-gray-500">Last updated: 14 December 2026</p>
    </main>
  );
}
