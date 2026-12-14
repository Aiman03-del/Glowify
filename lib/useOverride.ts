"use client";

import { useEffect, useState } from "react";
import { getOverrides, type ProductOverride } from "@/lib/adminStore";
import type { Product } from "@/lib/products";

/** Admin price/stock override for a product, synced from Firestore. */
export function useOverride(productId: number): ProductOverride {
  const [override, setOverride] = useState<ProductOverride>({});
  useEffect(() => {
    const read = () => setOverride(getOverrides()[productId] ?? {});
    read();
    window.addEventListener("glowify-db-sync", read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("glowify-db-sync", read);
      window.removeEventListener("storage", read);
    };
  }, [productId]);
  return override;
}

export function withOverride(product: Product, override: ProductOverride): Product {
  if (override.price == null && override.stock == null) return product;
  return {
    ...product,
    price: override.price ?? product.price,
    stock: override.stock ?? product.stock,
  };
}
