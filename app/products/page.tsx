import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import ProductsClient from "@/components/sections/ProductsClient";
import ProductGridSkeleton from "@/components/sections/ProductGridSkeleton";
import { concernsOf } from "@/lib/products";
import { fetchProductsServer } from "@/lib/productsServer";

export const metadata: Metadata = {
  title: "Shop Skincare | Glowify",
  description:
    "Shop Glowify serums, moisturizers, cleansers and sunscreen. Filter by skin type, concern and price to find your routine.",
  alternates: { canonical: "/products" },
  openGraph: {
    title: "Shop Skincare | Glowify",
    description: "Gentle, effective skincare for every skin type and concern.",
    type: "website",
  },
};

export default async function ProductsPage() {
  const concerns = concernsOf(await fetchProductsServer());
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Shop skincare</h1>
        <p className="mx-auto mt-3 max-w-xl text-gray-600">
          Gentle formulas for real skin. Filter by your skin type or concern,
          or take the <Link href="/quiz" className="font-medium text-pink-800 underline underline-offset-2 hover:text-pink-900">2-minute skin quiz</Link> and
          we will build your routine.
        </p>
        <nav aria-label="Shop by concern" className="mt-6 flex flex-wrap justify-center gap-2">
          {concerns.map((c) => (
            <Link
              key={c}
              href={`/products?concern=${encodeURIComponent(c)}`}
              className="inline-flex min-h-10 items-center rounded-full border border-pink-200 bg-white px-4 text-sm font-medium text-pink-900 transition hover:border-pink-400 hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700"
            >
              {c}
            </Link>
          ))}
        </nav>
      </header>

      <div className="mt-10">
        <Suspense fallback={<ProductGridSkeleton />}>
          <ProductsClient />
        </Suspense>
      </div>
    </main>
  );
}
