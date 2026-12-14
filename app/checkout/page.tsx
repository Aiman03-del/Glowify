import type { Metadata } from "next";
import CheckoutForm from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Complete your Glowify order. Guest checkout available — cash on delivery, bKash, Nagad, or card.",
};

export default function CheckoutPage() {
  return (
    <main className="bg-pink-50/40 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h1 className="text-3xl font-semibold text-gray-900">Checkout</h1>
        <p className="mt-1 text-sm text-gray-600">
          Almost there — tell us where to deliver, and choose how you&rsquo;d like to pay.
        </p>
        <div className="mt-8">
          <CheckoutForm />
        </div>
      </div>
    </main>
  );
}
