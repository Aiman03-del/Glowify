"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scale, Trash2, X } from "lucide-react";
import { useCompare, COMPARE_MAX } from "@/context/CompareContext";
import { findProduct } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";

export default function CompareBar() {
  const { products } = useProducts();
  const getProductById = (id: number) => findProduct(products, id);

  const pathname = usePathname() || "";
  const { selected, remove, clear } = useCompare();

  const HIDDEN_ON = ["/compare", "/checkout", "/order-confirmation", "/track-order", "/admin", "/sign-in", "/sign-up", "/account", "/contact"];
  const items = selected.map(getProductById).filter(Boolean);
  if (items.length === 0 || HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:px-6 sm:pb-5">
      <div
        role="region"
        aria-label="Product comparison tray"
        className="mx-auto flex max-w-3xl flex-wrap items-center gap-3 rounded-3xl border border-pink-200 bg-white/97 px-4 py-3 shadow-2xl shadow-pink-900/15 backdrop-blur"
      >
        <div className="flex items-center gap-2">
          {items.map((p) => (
            <span key={p!.id} className="group relative">
              <Image
                src={p!.images[0]}
                alt={p!.name}
                width={48}
                height={56}
                className="h-14 w-12 rounded-xl border border-pink-100 object-cover"
              />
              <button
                type="button"
                aria-label={`Remove ${p!.name} from compare`}
                onClick={() => remove(p!.id)}
                className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-pink-900 text-white shadow focus-visible:outline-2 focus-visible:outline-pink-700"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {Array.from({ length: COMPARE_MAX - items.length }).map((_, i) => (
            <span key={i} aria-hidden className="hidden h-14 w-12 rounded-xl border-2 border-dashed border-pink-200 sm:block" />
          ))}
        </div>

        <div className="min-w-28 flex-1">
          <p className="text-sm font-bold text-pink-950">
            Compare {items.length}/{COMPARE_MAX}
          </p>
          <p className="text-xs text-gray-600">
            {items.length < 2 ? "Add one more product to compare." : "Ready when you are."}
          </p>
        </div>

        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-pink-900 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700"
        >
          <Trash2 className="h-4 w-4" aria-hidden /> Clear
        </button>
        {items.length >= 2 ? (
          <Link
            href="/compare"
            className="inline-flex items-center gap-2 rounded-full bg-pink-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
          >
            <Scale className="h-4 w-4" aria-hidden /> Compare now
          </Link>
        ) : (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-500"
          >
            <Scale className="h-4 w-4" aria-hidden /> Compare now
          </button>
        )}
      </div>
    </div>
  );
}
