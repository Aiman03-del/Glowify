"use client";

import { useState } from "react";
import Image from "next/image";
import { Pencil, Tag, X } from "lucide-react";

import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";
import { formatPrice, site } from "@/lib/site";
import { findProduct } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";

/* ------------------------------------------------------------------ */
/* Delivery options + totals (shared with CheckoutForm)                */
/* ------------------------------------------------------------------ */

export type DeliveryMethod = "inside-dhaka" | "outside-dhaka" | "express";

export const DELIVERY_OPTIONS: {
  id: DeliveryMethod;
  label: string;
  detail: string;
  charge: number;
  standard: boolean;
}[] = [
  {
    id: "inside-dhaka",
    label: "Inside Dhaka",
    detail: "1–2 working days",
    charge: site.delivery.insideDhaka,
    standard: true,
  },
  {
    id: "outside-dhaka",
    label: "Outside Dhaka",
    detail: "2–4 working days",
    charge: site.delivery.outsideDhaka,
    standard: true,
  },
  {
    id: "express",
    label: "Express",
    detail: "Next working day, priority dispatch",
    charge: site.delivery.express,
    standard: false,
  },
];

export function deliveryOption(method: DeliveryMethod) {
  return DELIVERY_OPTIONS.find((o) => o.id === method) ?? DELIVERY_OPTIONS[0];
}

/**
 * Delivery charge for a method. Standard delivery (Inside / Outside Dhaka)
 * is free once the order reaches the free-shipping threshold after any
 * promo discount. Express is always charged.
 */
export function deliveryChargeFor(method: DeliveryMethod, subtotalAfterDiscount: number): number {
  const option = deliveryOption(method);
  if (option.standard && subtotalAfterDiscount >= site.freeShippingThreshold) return 0;
  return option.charge;
}

export function orderTotals(subtotal: number, discount: number, method: DeliveryMethod) {
  const afterDiscount = Math.max(0, +(subtotal - discount).toFixed(2));
  const deliveryCharge = deliveryChargeFor(method, afterDiscount);
  const total = +(afterDiscount + deliveryCharge).toFixed(2);
  return { afterDiscount, deliveryCharge, total };
}

/* ------------------------------------------------------------------ */
/* Summary sidebar                                                     */
/* ------------------------------------------------------------------ */

export default function OrderSummary({ deliveryMethod }: { deliveryMethod: DeliveryMethod }) {
  const { products } = useProducts();
  const getProductById = (id: number) => findProduct(products, id);

  const { cart, subtotal, discount, promoCode, applyPromo, removePromo } = useCart();
  const { openCart } = useUI();
  const [code, setCode] = useState("");
  const [promoMessage, setPromoMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const { afterDiscount, deliveryCharge, total } = orderTotals(subtotal, discount, deliveryMethod);
  const option = deliveryOption(deliveryMethod);
  const awayFromFree = Math.max(0, site.freeShippingThreshold - afterDiscount);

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
    <div className="space-y-4 lg:sticky lg:top-40 lg:self-start">
    <aside
      aria-label="Order summary"
      className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Order summary</h2>
        <button
          type="button"
          onClick={openCart}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-pink-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 rounded"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Edit cart
        </button>
      </div>

      <ul className="mt-4 space-y-4">
        {cart.map((item) => (
          <li key={item.cartItemId} className="flex items-center gap-3">
            <span className="relative shrink-0">
              <Image
                src={getProductById(item.productId)?.images[0] || item.image || "/assets/products/hydraglow-serum.jpg"}
                alt=""
                width={56}
                height={56}
                loading="lazy"
                className="h-14 w-14 rounded-xl border border-pink-50 object-cover"
              />
              <span
                aria-label={`Quantity ${item.quantity}`}
                className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-pink-700 px-1 text-[11px] font-bold text-white"
              >
                {item.quantity}
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-900">{item.name}</p>
              {item.options && Object.keys(item.options).length > 0 ? (
                <p className="truncate text-xs text-gray-500">
                  {Object.entries(item.options)
                    .map(([k, v]) => `${k}: ${v}`)
                    .join(" · ")}
                </p>
              ) : null}
              <p className="text-xs text-gray-500">{formatPrice(item.price)} each</p>
            </div>
            <p className="text-sm font-semibold text-gray-900">
              {formatPrice(item.price * item.quantity)}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-5 border-t border-gray-100 pt-4">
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
              className="inline-flex items-center gap-1 font-medium text-emerald-800 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
            >
              <X className="h-4 w-4" aria-hidden="true" /> Remove
            </button>
          </div>
        ) : (
          <div>
            <label htmlFor="summary-promo" className="text-sm font-medium text-gray-700">
              Promo code
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="summary-promo"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApplyPromo();
                  }
                }}
                placeholder="GLOW10"
                autoComplete="off"
                aria-describedby={promoMessage ? "summary-promo-message" : undefined}
                className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm uppercase placeholder:normal-case focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-100"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="shrink-0 rounded-full border border-pink-700 px-4 py-2 text-sm font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
              >
                Apply
              </button>
            </div>
          </div>
        )}
        {promoMessage ? (
          <p
            id="summary-promo-message"
            role={promoMessage.ok ? "status" : "alert"}
            className={`mt-2 text-sm ${promoMessage.ok ? "text-emerald-700" : "text-red-600"}`}
          >
            {promoMessage.text}
          </p>
        ) : null}
      </div>

      <dl className="mt-5 space-y-2.5 border-t border-gray-100 pt-4 text-sm text-gray-700">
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
        <div className="flex justify-between">
          <dt>Delivery · {option.label}</dt>
          <dd className="font-medium text-gray-900">
            {deliveryCharge === 0 ? (
              <span className="text-emerald-700">Free</span>
            ) : (
              formatPrice(deliveryCharge)
            )}
          </dd>
        </div>
        <div className="flex justify-between border-t border-gray-100 pt-3 text-base font-semibold text-gray-900">
          <dt>Total</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>

      {option.standard && deliveryCharge > 0 && awayFromFree > 0 ? (
        <p className="mt-3 rounded-xl bg-pink-50 px-3 py-2.5 text-sm text-pink-900">
          Add {formatPrice(awayFromFree)} more to get free standard delivery.
        </p>
      ) : null}
      {option.standard && deliveryCharge === 0 ? (
        <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800">
          You&rsquo;ve unlocked free standard delivery.
        </p>
      ) : null}
      {!option.standard ? (
        <p className="mt-3 text-xs text-gray-500">
          Free delivery over {formatPrice(site.freeShippingThreshold)} applies to standard
          delivery; express is always {formatPrice(site.delivery.express)}.
        </p>
      ) : null}
    </aside>
    <div className="rounded-3xl border border-pink-100 bg-pink-50/70 p-6 text-sm leading-relaxed text-pink-950">
      <p className="font-semibold">Need a hand?</p>
      <p className="mt-1 text-gray-700">
        Message us on WhatsApp at {site.whatsappDisplay} ({site.hours}) and we
        will help you finish your order. Cash on delivery, bKash and Nagad are
        accepted, and standard delivery is free over {formatPrice(site.freeShippingThreshold)}.
      </p>
    </div>
    </div>
  );
}
