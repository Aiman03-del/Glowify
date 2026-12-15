"use client";

import { useEffect, useState } from "react";
import Stars from "@/components/ui/Stars";
import { fetchAllReviewsFromDb } from "@/lib/db";
import { findProduct } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";
import type { Review } from "@/lib/reviews";

export default function Testimonials() {
  const { products } = useProducts();
  const [reviews, setReviews] = useState<(Review & { productId: number })[]>([]);

  useEffect(() => {
    let live = true;
    fetchAllReviewsFromDb().then((rows) => {
      if (live && rows) setReviews(rows);
    });
    return () => { live = false; };
  }, []);

  if (reviews.length === 0) return null;

  return (
    <section aria-labelledby="reviews-heading" className="bg-[#fff5f8]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <p className="text-center text-sm font-bold uppercase tracking-wider text-pink-800">Reviews</p>
        <h2 id="reviews-heading" className="mt-1 text-center font-display text-3xl font-bold text-pink-950 sm:text-4xl">
          What our customers say
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r, i) => (
            <figure key={`${r.user}-${r.date}-${i}`} className="flex h-full flex-col rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
              <Stars rating={r.rating} size={16} />
              <blockquote className="mt-3 flex-1 leading-relaxed text-gray-800">“{r.comment}”</blockquote>
              <figcaption className="mt-5 border-t border-pink-50 pt-4">
                <p className="font-semibold text-pink-950">{r.user}</p>
                <p className="text-sm text-gray-600">
                  {r.verified ? "Verified buyer" : "Customer"}
                  {findProduct(products, r.productId) ? ` — ${findProduct(products, r.productId)!.name}` : ""}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
