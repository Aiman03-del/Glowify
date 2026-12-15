"use client";

import { categoriesOf, concernsOf, skinTypesOf, type Product } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";

export type SortKey = "featured" | "price-asc" | "price-desc" | "rating" | "newest";

export interface ProductFilters {
  q: string;
  cat: string;
  skin: string;
  concern: string;
  tag: string;
  price: string;
  sort: SortKey;
}

export const emptyFilters: ProductFilters = {
  q: "", cat: "", skin: "", concern: "", tag: "", price: "", sort: "featured",
};

export const priceRanges: { value: string; label: string; test: (n: number) => boolean }[] = [
  { value: "under-20", label: "Under $20", test: (n) => n < 20 },
  { value: "20-30", label: "$20 – $30", test: (n) => n >= 20 && n <= 30 },
  { value: "over-30", label: "Over $30", test: (n) => n > 30 },
];


function Group({
  title, options, value, onPick,
}: {
  title: string;
  options: { value: string; label: string; count: number }[];
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <fieldset className="border-b border-pink-100 py-4 first:pt-0 last:border-0">
      <legend className="float-left mb-2 text-sm font-semibold text-gray-900">{title}</legend>
      <div className="clear-both space-y-0.5">
        {options.map((o) => {
          const active = value === o.value;
          return (
            <label
              key={o.value}
              className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition hover:bg-pink-50 ${
                active ? "bg-pink-50 font-medium text-pink-900" : "text-gray-700"
              }`}
            >
              <input
                type="checkbox"
                checked={active}
                onChange={() => onPick(active ? "" : o.value)}
                className="h-4 w-4 shrink-0 accent-pink-700"
              />
              <span className="flex-1">{o.label}</span>
              <span className="text-xs text-gray-500">{o.count}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function ProductFilterSidebar({
  filters, onChange,
}: {
  filters: ProductFilters;
  onChange: (patch: Partial<ProductFilters>) => void;
}) {
  const { products } = useProducts();
  const categories = categoriesOf(products);
  const concerns = concernsOf(products);
  const skinTypes = skinTypesOf(products);
  const allTags = Array.from(new Set(products.flatMap((p) => p.tags))).sort();
  const countBy = (pred: (p: Product) => boolean) => products.filter(pred).length;
  return (
    <div>
      <Group
        title="Category"
        value={filters.cat}
        onPick={(v) => onChange({ cat: v })}
        options={categories.map((c) => ({
          value: c, label: c, count: countBy((p) => p.category === c),
        }))}
      />
      <Group
        title="Skin type"
        value={filters.skin}
        onPick={(v) => onChange({ skin: v })}
        options={skinTypes.map((s) => ({
          value: s, label: s, count: countBy((p) => p.skinTypes.includes(s)),
        }))}
      />
      <Group
        title="Concern"
        value={filters.concern}
        onPick={(v) => onChange({ concern: v })}
        options={concerns.map((c) => ({
          value: c, label: c, count: countBy((p) => p.concerns.includes(c)),
        }))}
      />
      <Group
        title="Price"
        value={filters.price}
        onPick={(v) => onChange({ price: v })}
        options={priceRanges.map((r) => ({
          value: r.value, label: r.label, count: countBy((p) => r.test(p.price)),
        }))}
      />
      <Group
        title="Good to know"
        value={filters.tag}
        onPick={(v) => onChange({ tag: v })}
        options={allTags.map((t) => ({
          value: t, label: t, count: countBy((p) => p.tags.includes(t)),
        }))}
      />
    </div>
  );
}
