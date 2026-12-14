"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { BadgeCheck, Star, ThumbsUp } from "lucide-react";
import { addUserReview, allReviews, type Review } from "@/lib/reviews";
import { fetchReviewsFromDb, saveReviewToDb } from "@/lib/db";
import type { Product } from "@/lib/products";
import Stars from "@/components/ui/Stars";

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const subscribe = () => () => {};
const getSnapshot = () => {
  try { return localStorage.getItem("glowify-user-reviews") || "{}"; } catch { return "{}"; }
};
const getServerSnapshot = () => "{}";

export default function ReviewsSection({ product }: { product: Product }) {
  // User reviews live in localStorage; read them as an external store so the
  // server render (seed reviews only) hydrates cleanly.
  const stored = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [bump, setBump] = useState(0);
  const [remoteReviews, setRemoteReviews] = useState<Review[]>([]);
  useEffect(() => {
    let live = true;
    fetchReviewsFromDb(product.id).then((rows) => {
      if (live && rows) setRemoteReviews(rows);
    });
    return () => { live = false; };
  }, [product.id, bump]);
  const reviews = useMemo<Review[]>(() => {
    const local = allReviews(product.id);
    const seen = new Set(local.map((r) => `${r.user}|${r.date}|${r.comment}`));
    return [...remoteReviews.filter((r) => !seen.has(`${r.user}|${r.date}|${r.comment}`)), ...local];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id, stored, bump, remoteReviews]);
  const [helped, setHelped] = useState<Set<number>>(new Set());
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [thanks, setThanks] = useState(false);

  const breakdown = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    reviews.forEach((r) => { counts[Math.min(5, Math.max(1, Math.round(r.rating))) - 1]++; });
    return counts.reverse(); // 5 stars first
  }, [reviews]);

  // Single source of truth: the catalogue rating shown in the PDP header.
  const shownAvg = product.rating;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Please add your name.");
    if (!rating) return setError("Please pick a star rating.");
    if (comment.trim().length < 4) return setError("Please write a few words about the product.");
    const review: Review = {
      user: name.trim(),
      rating,
      comment: comment.trim(),
      date: new Date().toISOString().slice(0, 10),
      verified: false,
      helpful: 0,
    };
    addUserReview(product.id, review);
    void saveReviewToDb(product.id, review);
    setBump((b) => b + 1);
    setName(""); setRating(0); setComment(""); setError("");
    setThanks(true);
  }

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="mt-16 scroll-mt-28">
      <h2 id="reviews-heading" className="text-2xl font-bold text-gray-900">Reviews</h2>

      <div className="mt-6 grid gap-8 rounded-3xl border border-pink-100 bg-white p-6 sm:p-8 lg:grid-cols-[260px_1fr]">
        <div>
          <p className="text-4xl font-bold text-gray-900">{shownAvg.toFixed(1)}</p>
          <div className="mt-2"><Stars rating={shownAvg} size={18} /></div>
          <p className="mt-2 text-sm text-gray-600">
            Based on {product.reviewCount} ratings
            {reviews.length > 0 && <> · showing {reviews.length} written review{reviews.length === 1 ? "" : "s"}</>}
          </p>
          <div className="mt-5 space-y-2" aria-label="Rating breakdown">
            {breakdown.map((count, i) => {
              const stars = 5 - i;
              const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
              return (
                <div key={stars} className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="w-7 shrink-0">{stars}★</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-pink-100">
                    <span className="block h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="w-10 shrink-0 text-right text-xs">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          {reviews.length === 0 ? (
            <p className="text-gray-600">No written reviews yet. Be the first to share how it worked for you.</p>
          ) : (
            <ul className="divide-y divide-pink-50">
              {reviews.map((r, i) => (
                <li key={`${r.user}-${r.date}-${i}`} className="py-5 first:pt-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-pink-100 text-sm font-bold text-pink-800" aria-hidden>
                      {r.user.trim().charAt(0).toUpperCase() || "?"}
                    </span>
                    <span className="font-semibold text-gray-900">{r.user}</span>
                    {r.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800">
                        <BadgeCheck className="h-3.5 w-3.5" /> Verified buyer
                      </span>
                    )}
                    <span className="text-xs text-gray-500">{formatDate(r.date)}</span>
                  </div>
                  <div className="mt-2"><Stars rating={r.rating} /></div>
                  <p className="mt-2 leading-relaxed text-gray-700">{r.comment}</p>
                  <button
                    onClick={() => setHelped((prev) => new Set(prev).add(i))}
                    disabled={helped.has(i)}
                    aria-pressed={helped.has(i)}
                    className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-pink-200 px-3.5 text-sm text-gray-700 transition hover:bg-pink-50 disabled:border-pink-700 disabled:bg-pink-50 disabled:text-pink-900 focus-visible:outline-2 focus-visible:outline-pink-700"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    Helpful ({(r.helpful ?? 0) + (helped.has(i) ? 1 : 0)})
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={submit} className="mt-8 rounded-2xl bg-pink-50 p-5" noValidate>
            <h3 className="font-semibold text-gray-900">Write a review</h3>
            {thanks && (
              <p role="status" className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                Thanks — your review is now shown above.
              </p>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="review-name" className="text-sm font-medium text-gray-800">Your name</label>
                <input
                  id="review-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aisha"
                  autoComplete="name"
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-pink-200 bg-white px-3.5 text-sm focus-visible:outline-2 focus-visible:outline-pink-700"
                />
              </div>
              <div>
                <span id="review-rating-label" className="text-sm font-medium text-gray-800">Your rating</span>
                <div className="mt-1.5 flex gap-1" role="radiogroup" aria-labelledby="review-rating-label">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={rating === n}
                      aria-label={`${n} star${n === 1 ? "" : "s"}`}
                      onClick={() => setRating(n)}
                      onMouseEnter={() => setHover(n)}
                      onMouseLeave={() => setHover(0)}
                      className="rounded-lg p-2 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-pink-700"
                    >
                      <Star className={`h-6 w-6 ${n <= (hover || rating) ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4">
              <label htmlFor="review-comment" className="text-sm font-medium text-gray-800">Your review</label>
              <textarea
                id="review-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                placeholder="How did it feel on your skin? How long have you used it?"
                className="mt-1.5 w-full rounded-xl border border-pink-200 bg-white px-3.5 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-pink-700"
              />
            </div>
            {error && <p role="alert" className="mt-3 text-sm font-medium text-red-700">{error}</p>}
            <button
              type="submit"
              className="mt-4 inline-flex min-h-11 items-center rounded-full bg-pink-700 px-6 text-sm font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
            >
              Post review
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
