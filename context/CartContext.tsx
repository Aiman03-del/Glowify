"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { site } from "@/lib/site";

export interface CartItem {
  cartItemId: string;
  productId: number;
  name: string;
  price: number;
  image?: string;
  images?: string[];
  quantity: number;
  options?: Record<string, string>;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (payload: { product: { id: number; name: string; price: number; image?: string; images?: string[] }; quantity?: number; options?: Record<string, string>; price?: number }) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  subtotal: number;
  itemCount: number;
  promoCode: string | null;
  discount: number;
  applyPromo: (code: string) => { ok: boolean; message: string };
  removePromo: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => load("glowify-cart", []));
  const [promoCode, setPromoCode] = useState<string | null>(() => load("glowify-promo", null));

  useEffect(() => { try { localStorage.setItem("glowify-cart", JSON.stringify(cart)); } catch {} }, [cart]);
  useEffect(() => { try { localStorage.setItem("glowify-promo", JSON.stringify(promoCode)); } catch {} }, [promoCode]);

  const addToCart: CartContextType["addToCart"] = ({ product, quantity = 1, options, price }) => {
    const optionsKey = options && Object.keys(options).length ? JSON.stringify(options) : "{}";
    const cartItemId = `${product.id}:${optionsKey}`;
    setCart((prev) => {
      const exists = prev.find((p) => p.cartItemId === cartItemId);
      if (exists) return prev.map((p) => p.cartItemId === cartItemId ? { ...p, quantity: p.quantity + quantity } : p);
      return [...prev, {
        cartItemId, productId: product.id, name: product.name,
        price: price ?? product.price, images: product.images,
        image: product.image || product.images?.[0], quantity, options,
      }];
    });
  };

  const removeFromCart = (id: string) => setCart((prev) => prev.filter((p) => p.cartItemId !== id));
  const updateQuantity = (id: string, quantity: number) =>
    setCart((prev) => quantity <= 0 ? prev.filter((p) => p.cartItemId !== id)
      : prev.map((p) => p.cartItemId === id ? { ...p, quantity } : p));
  const clearCart = () => { setCart([]); setPromoCode(null); };

  const subtotal = useMemo(() => cart.reduce((a, i) => a + i.price * i.quantity, 0), [cart]);
  const itemCount = useMemo(() => cart.reduce((a, i) => a + i.quantity, 0), [cart]);
  const promoPercent = (() => {
    if (!promoCode) return 0;
    if (site.promoCodes[promoCode]) return site.promoCodes[promoCode].percent;
    try {
      const custom = JSON.parse(localStorage.getItem("glowify-custom-coupons") || "[]") as { code: string; percent: number }[];
      return custom.find((c) => c.code === promoCode)?.percent ?? 0;
    } catch { return 0; }
  })();
  const discount = +(subtotal * promoPercent / 100).toFixed(2);

  const applyPromo = (code: string) => {
    const normalized = code.trim().toUpperCase();
    let promo = site.promoCodes[normalized];
    if (!promo) {
      try {
        const custom = JSON.parse(localStorage.getItem("glowify-custom-coupons") || "[]") as { code: string; percent: number; label?: string }[];
        const found = custom.find((c) => c.code === normalized);
        if (found) promo = { percent: found.percent, label: found.label || `${found.percent}% off` };
      } catch {}
    }
    if (!promo) return { ok: false, message: "That code is not valid. Try GLOW10." };
    setPromoCode(normalized);
    return { ok: true, message: `${normalized} applied — ${promo.label}.` };
  };
  const removePromo = () => setPromoCode(null);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, subtotal, itemCount, promoCode, discount, applyPromo, removePromo }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
