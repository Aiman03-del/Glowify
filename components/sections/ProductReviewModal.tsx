"use client";

import { useEffect } from "react";
import { BadgeCheck, X } from "lucide-react";
import type { Review } from "@/lib/reviews";
import Stars from "@/components/ui/Stars";

export default function ProductReviewModal({
  open, onClose, productName, reviews,
}: {
  open: boolean;
  onClose: () => void;
  productName: string;
  reviews: Review[];
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="reviews-modal-title">
      <button aria-label="Close reviews" onClick={onClose} className="absolute inset-0 bg-black/50" />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-hidden rounded-t-3xl bg-white shadow-xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-pink-100 px-5 py-4">
          <h3 id="reviews-modal-title" className="font-semibold text-gray-900">
            Reviews · {productName}
          </h3>
          <button
            onClick={onClose}
            aria-label="Close reviews"
            className="rounded-full p-2 text-gray-600 transition hover:bg-pink-50 hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex items-center gap-3 border-b border-pink-100 px-5 py-3">
          <Stars rating={avg} size={16} />
          <span className="text-sm text-gray-600">
            {avg.toFixed(1)} average · {reviews.length} review{reviews.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="max-h-[60vh] space-y-3 overflow-y-auto p-5">
          {reviews.length === 0 ? (
            <p className="py-6 text-center text-gray-600">No reviews yet.</p>
          ) : (
            reviews.map((r, i) => (
              <article key={`${r.user}-${r.date}-${i}`} className="rounded-2xl border border-pink-100 p-4">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold text-gray-900">{r.user}</span>
                  {r.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified buyer
                    </span>
                  )}
                  <span className="ml-auto"><Stars rating={r.rating} /></span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-gray-700">{r.comment}</p>
                <p className="mt-2 text-xs text-gray-500">
                  {new Date(`${r.date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
