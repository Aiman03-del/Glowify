"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Minus, Plus, ShoppingBag, X } from "lucide-react";
import {
  defaultOptions, getProductPrice, type Product,
} from "@/lib/products";
import { formatPrice } from "@/lib/site";
import Stars from "@/components/ui/Stars";
import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";
import { useWishlist } from "@/context/WishlistContext";

export default function QuickView({
  product, onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const { addToCart } = useCart();
  const { openCart } = useUI();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();
  // Parent remounts this with a key per product, so initial state is per product.
  const [options, setOptions] = useState<Record<string, string>>(() =>
    product ? defaultOptions(product) : {},
  );
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [product, onClose]);

  if (!product) return null;
  const price = getProductPrice(product, options);
  const wished = isWishlisted(product.id);
  const out = product.stock === 0;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={`Quick view: ${product.name}`}>
      <button aria-label="Close quick view" onClick={onClose} className="absolute inset-0 bg-black/50" />
      <div className="relative max-h-[calc(100dvh-1rem)] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-3xl bg-white pb-2 shadow-xl sm:max-h-[calc(100dvh-3rem)] sm:rounded-3xl">
        <button
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-3 top-3 z-10 rounded-full bg-white/95 p-2.5 text-gray-700 shadow-sm transition hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="grid sm:grid-cols-2">
          <div className="relative aspect-[4/3] bg-pink-50 sm:aspect-auto sm:min-h-[420px]">
            <Image src={product.images[0]} alt={product.name} fill sizes="(max-width:640px) 100vw, 384px" className="object-cover" />
          </div>
          <div className="flex flex-col p-6">
            <p className="text-xs font-medium uppercase tracking-wide text-pink-800">{product.category}</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">{product.name}</h2>
            {product.reviewCount > 0 ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                <Stars rating={product.rating} size={16} />
                <span>{product.rating} · {product.reviewCount} reviews</span>
              </p>
            ) : (
              <p className="mt-2 text-sm text-gray-500">No reviews yet</p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-gray-600">{product.description}</p>
            <p className="mt-4 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-pink-800">{formatPrice(price)}</span>
              {product.compareAtPrice && product.compareAtPrice > price && (
                <span className="text-gray-500 line-through">{formatPrice(product.compareAtPrice)}</span>
              )}
            </p>
            <p className={`mt-1 text-sm font-medium ${out ? "text-red-700" : product.stock <= 10 ? "text-amber-700" : "text-emerald-700"}`}>
              {out ? "Out of stock" : product.stock <= 10 ? `Only ${product.stock} left` : "In stock"}
            </p>

            {Object.entries(product.variants).map(([key, values]) => (
              <div key={key} className="mt-4">
                <p className="text-sm font-medium capitalize text-gray-800">
                  {key}: <span className="font-normal text-gray-600">{options[key]}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`Choose ${key}`}>
                  {values.map((v) => (
                    <button
                      key={v}
                      aria-pressed={options[key] === v}
                      onClick={() => setOptions((o) => ({ ...o, [key]: v }))}
                      className={`min-h-10 rounded-full border px-4 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700 ${
                        options[key] === v
                          ? "border-pink-700 bg-pink-700 font-semibold text-white"
                          : "border-pink-200 text-gray-700 hover:border-pink-400 hover:bg-pink-50"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="mt-5 flex items-center gap-3">
              <div className="flex items-center rounded-full border border-pink-200">
                <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-2.5 text-gray-700 hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{qty}</span>
                <button aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))} className="p-2.5 text-gray-700 hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                aria-label={wished ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
                aria-pressed={wished}
                onClick={() => wished ? removeFromWishlist(product.id) : addToWishlist(product)}
                className="rounded-full border border-pink-200 p-2.5 text-pink-700 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700"
              >
                <Heart className={`h-5 w-5 ${wished ? "fill-pink-700" : ""}`} />
              </button>
            </div>

            <button
              disabled={out}
              onClick={() => {
                addToCart({ product, quantity: qty, options, price });
                onClose();
                openCart();
              }}
              className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-pink-700 px-6 font-semibold text-white transition hover:bg-pink-800 disabled:cursor-not-allowed disabled:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
            >
              <ShoppingBag className="h-5 w-5" />
              Add to Cart · {formatPrice(price * qty)}
            </button>
            <Link
              href={`/products/${product.id}`}
              className="mt-3 inline-flex min-h-11 items-center justify-center rounded-full border border-pink-200 px-6 text-sm font-semibold text-pink-800 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
            >
              View full details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
