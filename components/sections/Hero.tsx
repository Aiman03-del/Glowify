"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf, Sparkles, Star } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";

export default function Hero() {
  const { products } = useProducts();
  const totalReviews = products.reduce((a, p) => a + p.reviewCount, 0);
  const avgRating = totalReviews ? (products.reduce((a, p) => a + p.rating * p.reviewCount, 0) / totalReviews).toFixed(1) : "0.0";

  return (
    <section className="overflow-hidden bg-[#fff5f8]">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-8 sm:px-6 lg:grid-cols-2 lg:pb-20 lg:pt-14">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-pink-900 ring-1 ring-pink-200">
            <Leaf className="h-4 w-4 text-pink-700" aria-hidden /> Cruelty-free · Made for humid climates
          </p>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] text-pink-950 sm:text-5xl lg:text-6xl">
            Gentle skincare for a <span className="text-pink-700">natural glow</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-gray-700">
            Barrier-friendly serums, creams and no-white-cast SPF 50 with ingredients that
            actually earn their place — niacinamide, ceramides, vitamin C. No twelve-step
            routines, no guesswork.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-pink-700 px-7 py-3.5 font-semibold text-white shadow-sm transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
              Shop Collection <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
            <Link href="/quiz"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-pink-900 ring-2 ring-pink-200 transition hover:ring-pink-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
              <Sparkles className="h-5 w-5 text-pink-700" aria-hidden /> Take the Skin Quiz
            </Link>
          </div>
          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            {totalReviews > 0 && (
              <div>
                <dt className="sr-only">Average rating</dt>
                <dd className="flex items-center gap-1.5 text-xl font-bold text-pink-950">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden /> {avgRating}/5
                </dd>
                <dd className="text-sm text-gray-600">{totalReviews.toLocaleString()} verified reviews</dd>
              </div>
            )}
            <div>
              <dt className="sr-only">Customers</dt>
              <dd className="text-xl font-bold text-pink-950">25,000+</dd>
              <dd className="text-sm text-gray-600">happy customers</dd>
            </div>
            <div>
              <dt className="sr-only">Cruelty-free</dt>
              <dd className="text-xl font-bold text-pink-950">100%</dd>
              <dd className="text-sm text-gray-600">cruelty-free formulas</dd>
            </div>
          </dl>
        </div>
        <div className="relative mx-auto w-full max-w-xl">
          <div className="relative aspect-[900/760] overflow-hidden rounded-[2rem] shadow-xl shadow-pink-900/10 ring-1 ring-pink-100">
            <Image
              src="/assets/products/hydraglow-serum.jpg"
              alt="Glowify HydraGlow Serum bottle on a soft pink background"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <p className="absolute -bottom-4 left-5 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-pink-950 shadow-lg ring-1 ring-pink-100">
            Free shipping over $50
            <span className="block text-xs font-medium text-gray-600">Cash on delivery · bKash · Nagad</span>
          </p>
        </div>
      </div>
    </section>
  );
}
