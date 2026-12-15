"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, Search, SlidersHorizontal, X } from "lucide-react";
import type { Product } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";
import ProductGridSkeleton from "@/components/sections/ProductGridSkeleton";
import ProductCard from "@/components/product/ProductCard";
import QuickView from "@/components/product/QuickView";
import ProductFilterSidebar, {
  emptyFilters, priceRanges, type ProductFilters, type SortKey,
} from "@/components/sections/ProductFilterSidebar";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "newest", label: "Newest" },
];

function fromParams(sp: URLSearchParams): ProductFilters {
  const sort = sp.get("sort") as SortKey | null;
  return {
    q: sp.get("q") ?? "",
    cat: sp.get("cat") ?? "",
    skin: sp.get("skin") ?? "",
    concern: sp.get("concern") ?? "",
    tag: sp.get("tag") ?? "",
    price: sp.get("price") ?? "",
    sort: sort && sortOptions.some((o) => o.value === sort) ? sort : "featured",
  };
}

function toQuery(f: ProductFilters): string {
  const sp = new URLSearchParams();
  if (f.q.trim()) sp.set("q", f.q.trim());
  if (f.cat) sp.set("cat", f.cat);
  if (f.skin) sp.set("skin", f.skin);
  if (f.concern) sp.set("concern", f.concern);
  if (f.tag) sp.set("tag", f.tag);
  if (f.price) sp.set("price", f.price);
  if (f.sort !== "featured") sp.set("sort", f.sort);
  return sp.toString();
}

export default function ProductsClient() {
  const { products, status } = useProducts();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<ProductFilters>(() =>
    fromParams(new URLSearchParams(searchParams.toString())),
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const firstSync = useRef(true);
  const lastUrlQuery = useRef(searchParams.toString());

  const patch = (p: Partial<ProductFilters>) => setFilters((f) => ({ ...f, ...p }));
  const clearAll = () => setFilters(emptyFilters);

  // Keep the URL in sync (shareable / back-button friendly) without a reload.
  useEffect(() => {
    const query = toQuery(filters);
    if (query === searchParams.toString()) return;
    const t = setTimeout(() => {
      lastUrlQuery.current = query;
      router.replace(query ? `/products?${query}` : "/products", { scroll: false });
    }, firstSync.current ? 0 : 300);
    firstSync.current = false;
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, products]);

  // Pick up external navigation (e.g. "shop by concern" links) that did not
  // come from our own URL sync above.
  useEffect(() => {
    const incoming = searchParams.toString();
    if (incoming !== lastUrlQuery.current) {
      lastUrlQuery.current = incoming;
      setFilters(fromParams(new URLSearchParams(incoming)));
    }
  }, [searchParams]);

  // Close the mobile drawer with Escape and lock scroll while it is open.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawerOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const results = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const range = priceRanges.find((r) => r.value === filters.price);
    const list = products.filter((p) => {
      if (q) {
        const hay = [
          p.name, p.description, p.category,
          ...p.ingredients, ...p.concerns, ...p.skinTypes, ...p.tags,
        ].join(" ").toLowerCase();
        if (!q.split(/\s+/).every((word) => hay.includes(word))) return false;
      }
      if (filters.cat && p.category !== filters.cat) return false;
      if (filters.skin && !p.skinTypes.includes(filters.skin)) return false;
      if (filters.concern && !p.concerns.includes(filters.concern)) return false;
      if (filters.tag && !p.tags.includes(filters.tag)) return false;
      if (range && !range.test(p.price)) return false;
      return true;
    });
    switch (filters.sort) {
      case "price-asc": return list.sort((a, b) => a.price - b.price);
      case "price-desc": return list.sort((a, b) => b.price - a.price);
      case "rating": return list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      case "newest": return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      default:
        return list.sort(
          (a, b) =>
            Number(Boolean(b.badge)) - Number(Boolean(a.badge)) ||
            b.rating * Math.log10(b.reviewCount + 1) - a.rating * Math.log10(a.reviewCount + 1),
        );
    }
  }, [filters, products]);

  const chips: { key: keyof ProductFilters; label: string }[] = [
    ...(filters.q.trim() ? [{ key: "q" as const, label: `“${filters.q.trim()}”` }] : []),
    ...(filters.cat ? [{ key: "cat" as const, label: filters.cat }] : []),
    ...(filters.skin ? [{ key: "skin" as const, label: `${filters.skin} skin` }] : []),
    ...(filters.concern ? [{ key: "concern" as const, label: filters.concern }] : []),
    ...(filters.tag ? [{ key: "tag" as const, label: filters.tag }] : []),
    ...(filters.price
      ? [{ key: "price" as const, label: priceRanges.find((r) => r.value === filters.price)?.label ?? filters.price }]
      : []),
  ];
  const activeCount = chips.length;

  if (status === "loading") return <ProductGridSkeleton />;
  if (status === "error" || products.length === 0) {
    return (
      <div className="rounded-3xl border border-pink-100 bg-white px-6 py-16 text-center">
        <h2 className="text-xl font-bold text-gray-900">No products available right now</h2>
        <p className="mx-auto mt-2 max-w-md text-gray-600">
          Our shop could not load its products. Please refresh the page or check back soon.
        </p>
      </div>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-10">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block" aria-label="Product filters">
        <div className="sticky top-28 rounded-3xl border border-pink-100 bg-white p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Filters</h2>
            {activeCount > 0 && (
              <button onClick={clearAll} className="min-h-10 text-sm font-medium text-pink-800 underline underline-offset-2 hover:text-pink-900 focus-visible:outline-2 focus-visible:outline-pink-700">
                Clear all
              </button>
            )}
          </div>
          <ProductFilterSidebar filters={filters} onChange={patch} />
        </div>
      </aside>

      <div>
        {/* Search + sort row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden />
            <input
              type="text" inputMode="search"
              value={filters.q}
              onChange={(e) => patch({ q: e.target.value })}
              placeholder="Search serums, ingredients, concerns…"
              aria-label="Search products by name, ingredient or concern"
              className="min-h-12 w-full rounded-full border border-pink-200 bg-white pl-12 pr-11 text-sm shadow-sm focus-visible:outline-2 focus-visible:outline-pink-700"
            />
            {filters.q && (
              <button
                aria-label="Clear search"
                onClick={() => patch({ q: "" })}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-gray-500 hover:bg-pink-50 hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              aria-haspopup="dialog"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-pink-200 bg-white px-5 text-sm font-semibold text-pink-900 shadow-sm transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700 sm:flex-none lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters{activeCount > 0 ? ` (${activeCount})` : ""}
            </button>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <span className="sr-only sm:not-sr-only">Sort</span>
              <select
                value={filters.sort}
                onChange={(e) => patch({ sort: e.target.value as SortKey })}
                aria-label="Sort products"
                className="min-h-12 rounded-full border border-pink-200 bg-white px-4 text-sm font-medium text-gray-800 shadow-sm focus-visible:outline-2 focus-visible:outline-pink-700"
              >
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <p className="mt-4 text-sm text-gray-600" role="status">
          {results.length} of {products.length} product{products.length === 1 ? "" : "s"}
          {filters.concern && <> for <span className="font-medium text-pink-900">{filters.concern.toLowerCase()}</span></>}
        </p>

        {chips.length > 0 && (
          <ul className="mt-3 flex flex-wrap items-center gap-2" aria-label="Active filters">
            {chips.map((chip) => (
              <li key={chip.key}>
                <button
                  onClick={() => patch({ [chip.key]: "" } as Partial<ProductFilters>)}
                  aria-label={`Remove filter ${chip.label}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-pink-700 py-1.5 pl-4 pr-3 text-sm font-medium text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
                >
                  {chip.label}
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
            <li>
              <button onClick={clearAll} className="min-h-10 px-2 text-sm font-medium text-pink-800 underline underline-offset-2 hover:text-pink-900 focus-visible:outline-2 focus-visible:outline-pink-700">
                Clear all
              </button>
            </li>
          </ul>
        )}

        {results.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-pink-200 bg-white px-6 py-16 text-center">
            <p className="text-lg font-semibold text-gray-900">Nothing matches those filters</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-600">
              Try a different search word, or clear a filter or two — your skin will thank you either way.
            </p>
            <button
              onClick={clearAll}
              className="mt-6 inline-flex min-h-12 items-center rounded-full bg-pink-700 px-7 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
            >
              Clear search &amp; filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
            {results.map((p) => (
              <div key={p.id} className="flex flex-col">
                <div className="flex-1">
                  <ProductCard product={p} />
                </div>
                <button
                  onClick={() => setQuickView(p)}
                  aria-label={`Quick view ${p.name}`}
                  className="mt-2 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full text-sm font-medium text-pink-800 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700"
                >
                  <Eye className="h-4 w-4" aria-hidden /> Quick view
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mobile filter drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Product filters">
          <button aria-label="Close filters" onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-black/50" />
          <div className="absolute inset-y-0 left-0 flex w-[85vw] max-w-sm flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-pink-100 px-5 py-4">
              <h2 className="font-semibold text-gray-900">
                Filters{activeCount > 0 ? ` (${activeCount} active)` : ""}
              </h2>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-2 text-gray-600 transition hover:bg-pink-50 hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ProductFilterSidebar filters={filters} onChange={patch} />
            </div>
            <div className="flex gap-3 border-t border-pink-100 p-4">
              <button
                onClick={clearAll}
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-pink-200 font-semibold text-pink-900 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700"
              >
                Clear all
              </button>
              <button
                onClick={() => setDrawerOpen(false)}
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-pink-700 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
              >
                Show {results.length} result{results.length === 1 ? "" : "s"}
              </button>
            </div>
          </div>
        </div>
      )}

      <QuickView key={quickView?.id ?? "closed"} product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
}
