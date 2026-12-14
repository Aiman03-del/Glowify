import type { Metadata } from "next";
import Link from "next/link";
import { formatPrice, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shipping & Delivery",
  description:
    "Glowify delivery charges, dispatch times and delivery estimates across Bangladesh. Free shipping on orders over $50.",
};

export default function ShippingPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-sm font-bold uppercase tracking-wider text-pink-800">Help centre</p>
      <h1 className="mt-1 font-display text-4xl font-bold text-pink-950 sm:text-5xl">Shipping &amp; delivery</h1>
      <p className="mt-3 leading-relaxed text-gray-700">
        We dispatch from {site.address}, {site.hours.toLowerCase()}. Orders placed before 4pm
        usually leave the same working day.
      </p>

      <div className="mt-8 overflow-hidden rounded-3xl border border-pink-100 bg-white shadow-sm">
        <table className="w-full text-left text-[15px]">
          <caption className="sr-only">Delivery options, charges and estimated times</caption>
          <thead>
            <tr className="bg-pink-50 text-pink-950">
              <th scope="col" className="px-6 py-3.5 font-bold">Delivery option</th>
              <th scope="col" className="px-6 py-3.5 font-bold">Charge</th>
              <th scope="col" className="px-6 py-3.5 font-bold">Estimated time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pink-50 text-gray-800">
            <tr>
              <td className="px-6 py-4 font-medium">Inside Dhaka</td>
              <td className="px-6 py-4">{formatPrice(site.delivery.insideDhaka)}</td>
              <td className="px-6 py-4">1–2 working days</td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-medium">Outside Dhaka</td>
              <td className="px-6 py-4">{formatPrice(site.delivery.outsideDhaka)}</td>
              <td className="px-6 py-4">2–4 working days</td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-medium">Express (Dhaka)</td>
              <td className="px-6 py-4">{formatPrice(site.delivery.express)}</td>
              <td className="px-6 py-4">Next working day</td>
            </tr>
            <tr className="bg-pink-50/60">
              <td className="px-6 py-4 font-semibold text-pink-950">Orders over ${site.freeShippingThreshold}</td>
              <td className="px-6 py-4 font-semibold text-pink-800">Free</td>
              <td className="px-6 py-4">Standard timing for your area</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-10 space-y-8 leading-relaxed text-gray-700">
        <section>
          <h2 className="font-display text-2xl font-bold text-pink-950">How delivery works</h2>
          <p className="mt-3">
            After you order, we pack your products with protective padding and hand the parcel
            to our courier partner. You will get a WhatsApp message when it is dispatched, and
            the courier will call before arriving. Please make sure your phone number and
            address are correct at checkout — most delays come from unreachable numbers.
          </p>
          <p className="mt-3">
            You can follow your order any time on our{" "}
            <Link href="/track-order" className="font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">Track Order</Link>{" "}
            page using your order ID (it starts with GLW-).
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold text-pink-950">Cash on delivery</h2>
          <p className="mt-3">
            If you chose cash on delivery, please keep the total amount ready. You may open
            the outer parcel in front of the courier to check the contents before paying —
            if anything is damaged or missing, refuse the parcel and tell us the same day so
            we can resend it free of charge.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold text-pink-950">Delays</h2>
          <p className="mt-3">
            Weather, hartals and public holidays can add a day or two, especially outside
            Dhaka. If your order has not arrived within the estimate above, message us on{" "}
            <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
              WhatsApp {site.whatsappDisplay}
            </a>{" "}
            with your order ID and we will chase the courier for you.
          </p>
        </section>
      </div>

      <p className="mt-12 text-sm text-gray-500">Last updated: 14 December 2026</p>
    </main>
  );
}
