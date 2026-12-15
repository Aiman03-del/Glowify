"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";
import ProductCard from "@/components/product/ProductCard";

export default function FeaturedProducts() {
  const { products, status } = useProducts();
  const featured = [...products]
    .sort((a, b) => b.reviewCount * b.rating - a.reviewCount * a.rating)
    .slice(0, 8);

  return (
    <section aria-labelledby="featured-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-pink-800">Customer favourites</p>
          <h2 id="featured-heading" className="mt-1 font-display text-3xl font-bold text-pink-950 sm:text-4xl">
            Bestsellers
          </h2>
          <p className="mt-2 max-w-xl text-gray-700">
            The products our customers reorder most — rated by real reviews, not by us.
          </p>
        </div>
        <Link href="/products"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 font-semibold text-pink-900 ring-2 ring-pink-200 transition hover:ring-pink-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
          View all products <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      {status === "loading" ? (
        <p className="mt-8 text-gray-600">Loading products…</p>
      ) : featured.length === 0 ? (
        <p className="mt-8 text-gray-600">No products are available right now. Please check back soon.</p>
      ) : null}
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
        {featured.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
