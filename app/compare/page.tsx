import type { Metadata } from "next";
import { Suspense } from "react";
import CompareClient from "@/components/product/CompareClient";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Compare Products | Glowify",
  description: "Compare Glowify skincare side by side — price, rating, ingredients, skin types and more.",
  alternates: { canonical: "/compare" },
};

export default function ComparePage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Compare products</h1>
        <p className="mx-auto mt-3 max-w-xl text-gray-600">
          Not sure which one fits your skin? Put up to four products side by side
          and check ingredients, skin types and price at a glance.
        </p>
      </header>
      <Suspense
        fallback={
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-label="Loading comparison">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-3xl border border-pink-100 bg-white">
                <Skeleton className="aspect-[6/7] w-full rounded-none" />
                <div className="space-y-2.5 p-4">
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-11 w-full rounded-full" />
                </div>
              </div>
            ))}
          </div>
        }
      >
        <CompareClient />
      </Suspense>
    </main>
  );
}
