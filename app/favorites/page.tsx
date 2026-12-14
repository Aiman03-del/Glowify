import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import FavoritesClient from "@/components/product/FavoritesClient";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "My Favorites | Glowify",
  description: "Your saved Glowify products. Move them to your cart or share your list with a friend.",
  alternates: { canonical: "/favorites" },
};

export default function FavoritesPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">My favorites</h1>
          <p className="mt-2 text-gray-600">Products you loved, kept in one place. No account needed.</p>
        </div>
        <Link
          href="/products"
          className="inline-flex min-h-11 items-center rounded-full border border-pink-200 bg-white px-5 text-sm font-semibold text-pink-900 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700"
        >
          Continue shopping
        </Link>
      </header>

      <Suspense
        fallback={
          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4" aria-busy="true" aria-label="Loading favorites">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-pink-100 bg-white">
                <Skeleton className="aspect-[6/7] w-full rounded-none" />
                <div className="space-y-2.5 p-4">
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-10 w-full rounded-full" />
                </div>
              </div>
            ))}
          </div>
        }
      >
        <FavoritesClient />
      </Suspense>
    </main>
  );
}
