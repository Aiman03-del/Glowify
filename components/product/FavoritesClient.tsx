"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Heart, Share2, ShoppingBag, X } from "lucide-react";
import { findProduct, type Product } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";
import ProductCard from "@/components/product/ProductCard";
import RecentlyViewed from "@/components/product/RecentlyViewed";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";

export default function FavoritesClient() {
  const { products } = useProducts();
  const getProductById = (id: number) => findProduct(products, id);

  const searchParams = useSearchParams();
  const { wishlist, removeFromWishlist, addToWishlist, isWishlisted } = useWishlist();
  const { addToCart } = useCart();
  const { openCart } = useUI();
  const [copied, setCopied] = useState(false);

  const idsParam = searchParams.get("ids");
  const sharedIds = useMemo(
    () =>
      idsParam
        ? Array.from(new Set(idsParam.split(",").map(Number).filter((n) => getProductById(n))))
        : null,
    [idsParam],
  );

  // A shared link (?ids=1,2) shows those products; otherwise your own saved list.
  const items: Product[] = sharedIds
    ? sharedIds.map(getProductById).filter((p): p is Product => Boolean(p))
    : wishlist
        .map((w) => getProductById(w.id))
        .filter((p): p is Product => Boolean(p));

  async function shareWishlist() {
    const ids = items.map((p) => p.id).join(",");
    const url = `${window.location.origin}/favorites?ids=${ids}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "My Glowify favorites", url });
        return;
      }
      throw new Error("no share sheet");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {}
    }
  }

  function moveToCart(p: Product) {
    addToCart({ product: p });
    if (!sharedIds) removeFromWishlist(p.id);
    openCart();
  }

  if (items.length === 0) {
    return (
      <>
        <div className="mx-auto mt-10 max-w-lg rounded-3xl border border-dashed border-pink-200 bg-white px-6 py-16 text-center">
          <Heart className="mx-auto h-12 w-12 text-pink-300" aria-hidden />
          <p className="mt-4 text-lg font-semibold text-gray-900">
            {sharedIds ? "This shared list is empty" : "No favorites yet"}
          </p>
          <p className="mt-2 text-sm text-gray-600">
            {sharedIds
              ? "The link may be old, or those products are no longer available."
              : "Tap the heart on any product to keep it here for later — no account needed."}
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex min-h-12 items-center rounded-full bg-pink-700 px-7 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
          >
            Browse products
          </Link>
        </div>
        <RecentlyViewed />
      </>
    );
  }

  return (
    <>
      {sharedIds && (
        <p className="mt-6 rounded-2xl bg-pink-100 px-4 py-3 text-center text-sm text-pink-900" role="status">
          You are viewing a shared favorites list.{" "}
          <Link href="/favorites" className="font-semibold underline underline-offset-2">
            See your own favorites
          </Link>
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-600" role="status">
          {items.length} saved product{items.length === 1 ? "" : "s"}
        </p>
        <button
          onClick={shareWishlist}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-pink-200 bg-white px-5 text-sm font-semibold text-pink-900 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-700" aria-hidden /> : <Share2 className="h-4 w-4" aria-hidden />}
          {copied ? "Link copied" : "Share this list"}
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {items.map((p) => (
          <div key={p.id} className="flex flex-col">
            <div className="flex-1">
              <ProductCard product={p} />
            </div>
            <div className="mt-2 flex gap-2">
              <button
                disabled={p.stock === 0}
                onClick={() => moveToCart(p)}
                aria-label={`Move ${p.name} to cart`}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-pink-700 bg-white px-3 text-sm font-semibold text-pink-800 transition hover:bg-pink-50 disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400 focus-visible:outline-2 focus-visible:outline-pink-700"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden />
                {sharedIds ? "Add to cart" : "Move to cart"}
              </button>
              {sharedIds ? (
                !isWishlisted(p.id) && (
                  <button
                    onClick={() => addToWishlist(p)}
                    aria-label={`Save ${p.name} to your favorites`}
                    className="inline-flex min-h-11 items-center justify-center rounded-full border border-pink-200 bg-white px-3.5 text-pink-700 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700"
                  >
                    <Heart className="h-4 w-4" aria-hidden />
                  </button>
                )
              ) : (
                <button
                  onClick={() => removeFromWishlist(p.id)}
                  aria-label={`Remove ${p.name} from favorites`}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-pink-200 bg-white px-3.5 text-gray-600 transition hover:bg-pink-50 hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <RecentlyViewed />
    </>
  );
}
