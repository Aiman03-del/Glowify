"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchProductsFromDb, fetchShopSettings } from "@/lib/db";
import type { Product } from "@/lib/products";

export type ProductsState = {
  products: Product[];
  status: "loading" | "ready" | "error";
};

const ProductsContext = createContext<ProductsState>({ products: [], status: "loading" });

/**
 * Loads the catalog from Firestore once for the whole storefront. There is
 * no bundled fallback: while loading, pages show skeletons; if the database
 * is empty or unreachable, pages show an honest empty state.
 */
export function ProductsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProductsState>({ products: [], status: "loading" });

  useEffect(() => {
    let live = true;
    Promise.all([fetchProductsFromDb(), fetchShopSettings()]).then(([rows, settings]) => {
      if (!live) return;
      if (rows == null) {
        setState({ products: [], status: "error" });
        return;
      }
      const overrides = settings?.overrides ?? {};
      const merged = rows.map((p) => {
        const o = overrides[String(p.id)];
        if (!o) return p;
        return { ...p, price: o.price ?? p.price, stock: o.stock ?? p.stock };
      });
      setState({ products: merged, status: "ready" });
    });
    return () => { live = false; };
  }, []);

  return <ProductsContext.Provider value={state}>{children}</ProductsContext.Provider>;
}

export function useProducts(): ProductsState {
  return useContext(ProductsContext);
}
