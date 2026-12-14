"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

export const COMPARE_MAX = 4;

interface CompareContextType {
  selected: number[];
  isSelected: (id: number) => boolean;
  toggle: (id: number) => void;
  remove: (id: number) => void;
  clear: () => void;
}

const CompareContext = createContext<CompareContextType | null>(null);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [selected, setSelected] = useState<number[]>(() => {
    if (typeof window === "undefined") return [];
    try { return JSON.parse(localStorage.getItem("glowify-compare") || "[]"); } catch { return []; }
  });
  useEffect(() => { try { localStorage.setItem("glowify-compare", JSON.stringify(selected)); } catch {} }, [selected]);

  const api: CompareContextType = useMemo(() => ({
    selected,
    isSelected: (id) => selected.includes(id),
    toggle: (id) => setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= COMPARE_MAX) { toast.error(`You can compare up to ${COMPARE_MAX} products.`); return prev; }
      return [...prev, id];
    }),
    remove: (id) => setSelected((prev) => prev.filter((x) => x !== id)),
    clear: () => setSelected([]),
  }), [selected]);

  return <CompareContext.Provider value={api}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used within a CompareProvider");
  return ctx;
}
