"use client";

import ProductCard from "@/components/product/ProductCard";
import { useProducts } from "@/context/ProductsContext";
import { findProduct } from "@/lib/products";

export default function RelatedProducts({ currentId }: { currentId: number }) {
  const { products } = useProducts();
  const current = findProduct(products, currentId);
  if (!current) return null;

  const related = products
    .filter((p) => p.id !== currentId)
    .map((p) => ({
      p,
      score:
        (p.category === current.category ? 2 : 0) +
        p.concerns.filter((c) => current.concerns.includes(c)).length +
        p.skinTypes.filter((s) => current.skinTypes.includes(s)).length * 0.25,
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.rating - a.p.rating)
    .slice(0, 4)
    .map((x) => x.p);

  if (!related.length) return null;

  return (
    <section aria-labelledby="related-heading" className="mt-16">
      <h2 id="related-heading" className="text-2xl font-bold text-gray-900">
        You may also like
      </h2>
      <p className="mt-1 text-sm text-gray-600">
        More picks for {current.concerns.join(" and ").toLowerCase()} and similar skin.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {related.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
