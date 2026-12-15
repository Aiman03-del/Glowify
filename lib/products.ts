export type Product = {
  id: number; slug: string; sku: string; name: string; price: number;
  compareAtPrice?: number; category: string; skinTypes: string[];
  concerns: string[]; tags: string[]; ingredients: string[];
  description: string; benefits: string[]; howToUse: string;
  images: string[]; variants: Record<string, string[]>;
  variantPrices?: Record<string, Record<string, number>>;
  stock: number; rating: number; reviewCount: number;
  badge?: string; isNew?: boolean; createdAt: string;
};

// Products live in Firestore (the "products" collection) — that is the only
// source of truth for the storefront. This module holds the type and small
// helpers shared by the pages that render database products.

export function findProduct(products: Product[], id: number): Product | undefined {
  return products.find((p) => p.id === id);
}

export function categoriesOf(products: Product[]): string[] {
  return Array.from(new Set(products.map((p) => p.category)));
}

export function concernsOf(products: Product[]): string[] {
  return Array.from(new Set(products.flatMap((p) => p.concerns)));
}

export function skinTypesOf(products: Product[]): string[] {
  return Array.from(new Set(products.flatMap((p) => p.skinTypes)));
}

export function getProductPrice(product: Product, options?: Record<string, string>): number {
  if (options && product.variantPrices) {
    for (const [key, prices] of Object.entries(product.variantPrices)) {
      const chosen = options[key];
      if (chosen && prices[chosen] != null) return prices[chosen];
    }
  }
  return product.price;
}

export function defaultOptions(product: Product): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, values] of Object.entries(product.variants)) {
    if (values.length) out[key] = values[0];
  }
  return out;
}
