"use client";

import { useMemo, useSyncExternalStore } from "react";
import ProductCard from "@/components/product/ProductCard";
import { findProduct, type Product } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";

export const RECENT_KEY = "glowify-recently-viewed";

export function recordRecentlyViewed(id: number) {
  try {
    const prev = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]") as number[];
    const next = [id, ...prev.filter((x) => x !== id)].slice(0, 8);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {}
}

const subscribe = () => () => {};
const getSnapshot = () => {
  try { return localStorage.getItem(RECENT_KEY) || "[]"; } catch { return "[]"; }
};
const getServerSnapshot = () => "[]";

export default function RecentlyViewed({ excludeId }: { excludeId?: number }) {
  const { products } = useProducts();
  const getProductById = (id: number) => findProduct(products, id);

  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const items = useMemo<Product[]>(() => {
    try {
      const ids = JSON.parse(raw) as number[];
      return ids
        .filter((id) => id !== excludeId)
        .map(getProductById)
        .filter((p): p is Product => Boolean(p))
        .slice(0, 4);
    } catch {
      return [];
    }
  }, [raw, excludeId]);

  if (!items.length) return null;

  return (
    <section aria-labelledby="recent-heading" className="mt-16">
      <h2 id="recent-heading" className="text-2xl font-bold text-gray-900">Recently viewed</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
