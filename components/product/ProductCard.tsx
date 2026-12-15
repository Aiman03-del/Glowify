"use client";
import Image from "next/image";
import Link from "next/link";
import { Heart, Scale, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/site";
import Stars from "@/components/ui/Stars";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCompare } from "@/context/CompareContext";
import { useUI } from "@/context/UIContext";
import { useOverride, withOverride } from "@/lib/useOverride";

export default function ProductCard({ product: baseProduct }: { product: Product }) {
  const product = withOverride(baseProduct, useOverride(baseProduct.id));
  const { addToCart } = useCart();
  const { openCart } = useUI();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();
  const { toggle, isSelected } = useCompare();
  const wished = isWishlisted(product.id);
  const sale = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[6/7] bg-pink-50">
        <Link href={`/products/${product.id}`} aria-label={`View ${product.name}`}>
          <Image src={product.images[0]} alt={product.name} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover" />
        </Link>
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {sale > 0 && <span className="rounded-full bg-pink-700 px-2 py-0.5 text-xs font-semibold text-white">-{sale}%</span>}
          {product.badge && <span className="rounded-full bg-white/95 px-2 py-0.5 text-xs font-semibold text-pink-800">{product.badge}</span>}
          {product.isNew && <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-xs font-semibold text-white">New</span>}
        </div>
        <button
          aria-label={wished ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
          onClick={() => wished ? removeFromWishlist(product.id) : addToWishlist(product)}
          className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-pink-700 shadow-sm transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-pink-700"
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-pink-700" : ""}`} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-pink-800">{product.category}</p>
        <h3 className="mt-1 font-semibold leading-snug text-gray-900">
          <Link href={`/products/${product.id}`} className="hover:text-pink-800">{product.name}</Link>
        </h3>
        {product.reviewCount > 0 ? (
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-600">
            <Stars rating={product.rating} />
            <span>{product.rating} ({product.reviewCount})</span>
          </div>
        ) : (
          <p className="mt-1.5 text-xs text-gray-500">No reviews yet</p>
        )}
        <p className="mt-2 line-clamp-2 text-sm text-gray-600">{product.description}</p>
        <div className="mt-auto pt-3">
          <p className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-pink-800">{formatPrice(product.price)}</span>
            {sale > 0 && <span className="text-sm text-gray-500 line-through">{formatPrice(product.compareAtPrice!)}</span>}
          </p>
          {product.stock <= 10 && product.stock > 0 && <p className="mt-0.5 text-xs font-medium text-amber-700">Only {product.stock} left</p>}
          {product.stock === 0 && <p className="mt-0.5 text-xs font-medium text-red-700">Out of stock</p>}
          <div className="mt-3 flex gap-2">
            <button
              disabled={product.stock === 0}
              onClick={() => { addToCart({ product }); openCart(); }}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-pink-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-pink-800 disabled:cursor-not-allowed disabled:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
            >
              <ShoppingBag className="h-4 w-4" /> Add to Cart
            </button>
            <button
              aria-label={isSelected(product.id) ? `Remove ${product.name} from compare` : `Compare ${product.name}`}
              aria-pressed={isSelected(product.id)}
              onClick={() => toggle(product.id)}
              className={`rounded-full border p-2 transition focus-visible:outline-2 focus-visible:outline-pink-700 ${isSelected(product.id) ? "border-pink-700 bg-pink-700 text-white" : "border-pink-200 text-pink-800 hover:bg-pink-50"}`}
            >
              <Scale className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
