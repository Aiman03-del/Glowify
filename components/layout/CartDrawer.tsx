"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from "lucide-react";

import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";
import { formatPrice, site } from "@/lib/site";
import { findProduct } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";

export default function CartDrawer() {
  const { products } = useProducts();
  const getProductById = (id: number) => findProduct(products, id);

  const {
    cart,
    itemCount,
    subtotal,
    discount,
    promoCode,
    applyPromo,
    removePromo,
    removeFromCart,
    updateQuantity,
  } = useCart();
  const { isCartOpen: open, closeCart } = useUI();

  const [code, setCode] = useState("");
  const [promoMessage, setPromoMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Move focus into the drawer when it opens; lock body scroll while open.
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const afterDiscount = Math.max(0, subtotal - discount);
  const threshold = site.freeShippingThreshold;
  const progress = Math.min(100, (afterDiscount / threshold) * 100);
  const awayFromFree = Math.max(0, threshold - afterDiscount);

  function handleApplyPromo() {
    if (!code.trim()) {
      setPromoMessage({ ok: false, text: "Enter a promo code first." });
      return;
    }
    const result = applyPromo(code);
    setPromoMessage({ ok: result.ok, text: result.message });
    if (result.ok) setCode("");
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-black/50"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.25 }}
            className="fixed right-0 top-0 z-50 flex h-dvh w-full max-w-sm flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-pink-100 px-5 py-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Your cart{" "}
                {itemCount > 0 ? (
                  <span className="text-sm font-medium text-gray-500">
                    ({itemCount} {itemCount === 1 ? "item" : "items"})
                  </span>
                ) : null}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="rounded-full p-2 text-gray-600 transition hover:bg-pink-50 hover:text-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-pink-50">
                  <ShoppingBag className="h-8 w-8 text-pink-700" aria-hidden="true" />
                </span>
                <p className="mt-4 text-lg font-semibold text-gray-900">Your cart is empty</p>
                <p className="mt-1 text-sm text-gray-500">
                  Add a serum, cream, or sunscreen to get started.
                </p>
                <Link
                  href="/products"
                  onClick={closeCart}
                  className="mt-6 rounded-full bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2"
                >
                  Browse products
                </Link>
              </div>
            ) : (
              <>
                <div className="border-b border-pink-100 bg-pink-50/60 px-5 py-3">
                  <p className="flex items-center gap-2 text-sm text-pink-900">
                    <Truck className="h-4 w-4 shrink-0 text-pink-700" aria-hidden="true" />
                    {awayFromFree > 0 ? (
                      <span>
                        Add <strong>{formatPrice(awayFromFree)}</strong> more for free standard
                        delivery
                      </span>
                    ) : (
                      <span>
                        <strong>Free standard delivery unlocked</strong> on this order
                      </span>
                    )}
                  </p>
                  <div
                    role="progressbar"
                    aria-label="Progress toward free standard delivery"
                    aria-valuemin={0}
                    aria-valuemax={threshold}
                    aria-valuenow={Math.min(threshold, Math.round(afterDiscount * 100) / 100)}
                    className="mt-2 h-2 overflow-hidden rounded-full bg-pink-100"
                  >
                    <div
                      className="h-full rounded-full bg-pink-700 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <ul className="min-h-0 flex-1 divide-y divide-gray-100 overflow-y-auto overscroll-contain px-5">
                  {cart.map((item) => (
                    <li key={item.cartItemId} className="flex gap-3 py-4">
                      <Image
                        src={getProductById(item.productId)?.images[0] || item.image || "/assets/products/hydraglow-serum.jpg"}
                        alt=""
                        width={72}
                        height={72}
                        loading="lazy"
                        className="h-[72px] w-[72px] shrink-0 rounded-2xl border border-pink-50 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium leading-snug text-gray-900">{item.name}</p>
                          <p className="shrink-0 font-semibold text-gray-900">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>
                        {item.options && Object.keys(item.options).length > 0 ? (
                          <p className="mt-0.5 text-xs text-gray-500">
                            {Object.entries(item.options)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(" · ")}
                          </p>
                        ) : null}
                        <p className="mt-0.5 text-xs text-gray-500">
                          {formatPrice(item.price)} each
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-gray-300">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-gray-700 transition hover:bg-pink-50 hover:text-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
                            >
                              <Minus className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span
                              aria-label={`Quantity: ${item.quantity}`}
                              className="min-w-8 text-center text-sm font-semibold text-gray-900"
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-gray-700 transition hover:bg-pink-50 hover:text-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.cartItemId)}
                            aria-label={`Remove ${item.name} from cart`}
                            className="inline-flex items-center gap-1 rounded px-1 py-1 text-sm font-medium text-gray-500 transition hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="max-h-[55dvh] shrink-0 overflow-y-auto border-t border-pink-100 px-5 py-4">
                  {promoCode ? (
                    <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2.5 text-sm">
                      <span className="inline-flex items-center gap-2 font-medium text-emerald-800">
                        <Tag className="h-4 w-4" aria-hidden="true" />
                        {promoCode} applied
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          removePromo();
                          setPromoMessage(null);
                        }}
                        aria-label={`Remove promo code ${promoCode}`}
                        className="rounded font-medium text-emerald-800 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="drawer-promo" className="sr-only">
                        Promo code
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="drawer-promo"
                          type="text"
                          value={code}
                          onChange={(e) => setCode(e.target.value.toUpperCase())}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleApplyPromo();
                            }
                          }}
                          placeholder="Promo code (try GLOW10)"
                          autoComplete="off"
                          aria-describedby={promoMessage ? "drawer-promo-message" : undefined}
                          className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-2.5 text-sm uppercase placeholder:normal-case focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-100"
                        />
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          className="shrink-0 rounded-full border border-pink-700 px-4 py-2.5 text-sm font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  )}
                  {promoMessage ? (
                    <p
                      id="drawer-promo-message"
                      role={promoMessage.ok ? "status" : "alert"}
                      className={`mt-2 text-sm ${promoMessage.ok ? "text-emerald-700" : "text-red-600"}`}
                    >
                      {promoMessage.text}
                    </p>
                  ) : null}

                  <dl className="mt-4 space-y-1.5 text-sm text-gray-700">
                    <div className="flex justify-between">
                      <dt>Subtotal</dt>
                      <dd className="font-medium text-gray-900">{formatPrice(subtotal)}</dd>
                    </div>
                    {discount > 0 ? (
                      <div className="flex justify-between text-emerald-700">
                        <dt>Discount{promoCode ? ` (${promoCode})` : ""}</dt>
                        <dd className="font-medium">−{formatPrice(discount)}</dd>
                      </div>
                    ) : null}
                    <div className="flex justify-between text-base font-semibold text-gray-900">
                      <dt>Total before delivery</dt>
                      <dd>{formatPrice(afterDiscount)}</dd>
                    </div>
                  </dl>
                  <p className="mt-1 text-xs text-gray-500">
                    Delivery is calculated at checkout. Standard delivery is free over{" "}
                    {formatPrice(threshold)}.
                  </p>

                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="mt-4 block rounded-full bg-pink-700 px-6 py-3 text-center font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2"
                  >
                    Proceed to checkout
                  </Link>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="mt-2 w-full rounded-full px-6 py-2.5 font-medium text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
                  >
                    Continue shopping
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
