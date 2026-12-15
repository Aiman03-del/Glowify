"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Scale, ShoppingBag, Trash2, X } from "lucide-react";
import { findProduct, type Product } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";
import { formatPrice } from "@/lib/site";
import Stars from "@/components/ui/Stars";
import { useCompare, COMPARE_MAX } from "@/context/CompareContext";
import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";

export default function CompareClient() {
  const { products } = useProducts();
  const getProductById = (id: number) => findProduct(products, id);

  const router = useRouter();
  const searchParams = useSearchParams();
  const { selected, remove, clear, toggle } = useCompare();
  const { addToCart } = useCart();
  const { openCart } = useUI();

  const idsParam = searchParams.get("ids");
  const ids = useMemo(() => {
    const fromUrl = idsParam
      ? idsParam.split(",").map(Number).filter((n) => Number.isFinite(n) && getProductById(n))
      : null;
    return Array.from(new Set(fromUrl ?? selected)).slice(0, COMPARE_MAX);
  }, [idsParam, selected, products]);

  const items = ids
    .map(getProductById)
    .filter((p): p is Product => Boolean(p));
  const others = products.filter((p) => !ids.includes(p.id));

  function syncUrl(next: number[]) {
    router.replace(next.length ? `/compare?ids=${next.join(",")}` : "/compare", { scroll: false });
  }

  function removeOne(id: number) {
    remove(id);
    if (idsParam) syncUrl(ids.filter((x) => x !== id));
  }

  function addOne(id: number) {
    if (ids.length >= COMPARE_MAX) return;
    toggle(id);
    if (idsParam) syncUrl([...ids, id]);
  }

  function clearAll() {
    clear();
    if (idsParam) syncUrl([]);
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto mt-10 max-w-lg rounded-3xl border border-dashed border-pink-200 bg-white px-6 py-16 text-center">
        <Scale className="mx-auto h-12 w-12 text-pink-300" aria-hidden />
        <p className="mt-4 text-lg font-semibold text-gray-900">Nothing to compare yet</p>
        <p className="mt-2 text-sm text-gray-600">
          Tap the compare icon on any product and it will show up here, side by side
          with up to {COMPARE_MAX} products.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex min-h-12 items-center rounded-full bg-pink-700 px-7 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
        >
          Browse products
        </Link>
      </div>
    );
  }

  const rows: { label: string; render: (p: Product) => React.ReactNode }[] = [
    {
      label: "Price",
      render: (p) => (
        <span className="flex flex-wrap items-baseline gap-2">
          <span className="text-lg font-bold text-pink-800">{formatPrice(p.price)}</span>
          {p.compareAtPrice && p.compareAtPrice > p.price && (
            <span className="text-sm text-gray-500 line-through">{formatPrice(p.compareAtPrice)}</span>
          )}
        </span>
      ),
    },
    {
      label: "Rating",
      render: (p) => (
        p.reviewCount > 0 ? (
          <span className="flex items-center gap-2">
            <Stars rating={p.rating} />
            <span>{p.rating} ({p.reviewCount})</span>
          </span>
        ) : (
          <span className="text-gray-500">No reviews yet</span>
        )
      ),
    },
    { label: "Category", render: (p) => p.category },
    { label: "Skin types", render: (p) => p.skinTypes.join(", ") },
    { label: "Concerns", render: (p) => p.concerns.join(", ") },
    { label: "Key ingredients", render: (p) => p.ingredients.join(", ") },
    {
      label: "Options",
      render: (p) =>
        Object.entries(p.variants)
          .map(([k, v]) => `${k}: ${v.join(", ")}`)
          .join(" · "),
    },
    { label: "Good to know", render: (p) => p.tags.join(", ") || "—" },
    {
      label: "Stock",
      render: (p) =>
        p.stock === 0 ? (
          <span className="font-medium text-red-700">Out of stock</span>
        ) : p.stock <= 10 ? (
          <span className="font-medium text-amber-700">Only {p.stock} left</span>
        ) : (
          <span className="font-medium text-emerald-700">In stock</span>
        ),
    },
  ];

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-600" role="status">
          Comparing {items.length} of up to {COMPARE_MAX} products
          {items.length === 1 && " — add at least one more to see them side by side."}
        </p>
        <button
          onClick={clearAll}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-pink-800 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700"
        >
          <Trash2 className="h-4 w-4" aria-hidden /> Clear all
        </button>
      </div>

      <div className="mt-4 overflow-x-auto rounded-3xl border border-pink-100 bg-white shadow-sm">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Product comparison table</caption>
          <thead>
            <tr className="border-b border-pink-100">
              <th scope="col" className="sticky left-0 z-10 min-w-32 bg-pink-50 p-4 align-bottom font-medium text-gray-500">
                <span className="sr-only">Feature</span>
              </th>
              {items.map((p) => (
                <th key={p.id} scope="col" className="min-w-52 p-4 align-top">
                  <div className="relative aspect-[6/7] overflow-hidden rounded-2xl bg-pink-50">
                    <Link href={`/products/${p.id}`} aria-label={`View ${p.name}`}>
                      <Image src={p.images[0]} alt={p.name} fill sizes="240px" className="object-cover" />
                    </Link>
                    <button
                      onClick={() => removeOne(p.id)}
                      aria-label={`Remove ${p.name} from comparison`}
                      className="absolute right-2 top-2 rounded-full bg-white/95 p-2 text-gray-600 shadow-sm transition hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <Link href={`/products/${p.id}`} className="mt-3 block font-semibold text-gray-900 hover:text-pink-800">
                    {p.name}
                  </Link>
                  <button
                    disabled={p.stock === 0}
                    onClick={() => { addToCart({ product: p }); openCart(); }}
                    className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-pink-700 px-4 text-sm font-semibold text-white transition hover:bg-pink-800 disabled:cursor-not-allowed disabled:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden />
                    {p.stock === 0 ? "Out of stock" : "Add to Cart"}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.label} className={i % 2 ? "bg-pink-50/50" : ""}>
                <th scope="row" className={`sticky left-0 z-10 p-4 align-top font-medium text-gray-500 ${i % 2 ? "bg-pink-50" : "bg-white"}`}>
                  {row.label}
                </th>
                {items.map((p) => (
                  <td key={p.id} className="p-4 align-top text-gray-800">{row.render(p)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {items.length < COMPARE_MAX && (
        <section aria-labelledby="add-compare-heading" className="mt-10">
          <h2 id="add-compare-heading" className="text-lg font-semibold text-gray-900">Add another product</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {others.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => addOne(p.id)}
                  aria-label={`Add ${p.name} to comparison`}
                  className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-pink-100 bg-white p-3 text-left transition hover:border-pink-300 hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700"
                >
                  <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-pink-50">
                    <Image src={p.images[0]} alt="" fill sizes="44px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-gray-900">{p.name}</span>
                    <span className="block text-xs text-gray-500">{formatPrice(p.price)} · {p.category}</span>
                  </span>
                  <Plus className="h-5 w-5 shrink-0 text-pink-700" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
