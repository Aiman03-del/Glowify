"use client";

import { Suspense, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, PackageSearch, Search } from "lucide-react";

import { findOrder, loadOrders, type Order } from "@/lib/orders";
import { fetchOrderFromDb } from "@/lib/db";
import { formatPrice, site } from "@/lib/site";
import { StatusBadge, StatusTimeline, formatOrderDate } from "@/components/checkout/orderUi";

/** Compare phone numbers ignoring +880 / 880 / 0 prefixes and separators. */
function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("880")) return digits.slice(3);
  if (digits.startsWith("0")) return digits.slice(1);
  return digits;
}

const EMPTY_ORDERS: Order[] = [];
let recentCache: { raw: string; orders: Order[] } = { raw: "", orders: EMPTY_ORDERS };

function TrackContent() {
  const searchParams = useSearchParams();
  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ orderId?: string; phone?: string }>({});
  const [result, setResult] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const recent = useSyncExternalStore(
    () => () => {},
    () => {
      const raw = localStorage.getItem("glowify-orders") || "[]";
      if (raw !== recentCache.raw) {
        recentCache = { raw, orders: loadOrders().slice(0, 3) };
      }
      return recentCache.orders;
    },
    () => EMPTY_ORDERS
  );
  const [prefilled, setPrefilled] = useState(false);
  const fromUrl = searchParams.get("id");
  if (fromUrl && !prefilled) {
    setPrefilled(true);
    setOrderId(fromUrl);
    const found = findOrder(fromUrl);
    if (found) {
      setResult(found);
      setSearched(true);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (!orderId.trim()) nextErrors.orderId = "Enter your order ID, e.g. GLW-ABC123.";
    if (!phone.trim()) nextErrors.phone = "Enter the mobile number you ordered with.";
    setErrors(nextErrors);
    if (nextErrors.orderId) {
      document.getElementById("track-order-id")?.focus();
      return;
    }
    if (nextErrors.phone) {
      document.getElementById("track-phone")?.focus();
      return;
    }

    const found = findOrder(orderId.trim()) ?? (await fetchOrderFromDb(orderId.trim())) ?? undefined;
    const phoneMatches =
      found && normalizePhone(found.customer.phone) === normalizePhone(phone);
    setResult(phoneMatches ? found : null);
    setSearched(true);
  }

  const inputClass = (error?: string) =>
    `w-full rounded-xl border bg-white px-4 py-2.5 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
      error
        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
        : "border-gray-300 focus:border-pink-500 focus:ring-pink-100"
    }`;

  return (
    <main className="bg-pink-50/40 py-10 sm:py-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <h1 className="text-3xl font-semibold text-gray-900">Track your order</h1>
        <p className="mt-1 text-sm text-gray-600">
          Enter your order ID and the mobile number you used at checkout.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 rounded-3xl border border-pink-100 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="track-order-id" className="text-sm font-medium text-gray-800">
                Order ID
              </label>
              <input
                id="track-order-id"
                type="text"
                autoComplete="off"
                value={orderId}
                onChange={(e) => {
                  setOrderId(e.target.value.toUpperCase());
                  setErrors((prev) => ({ ...prev, orderId: undefined }));
                }}
                aria-invalid={!!errors.orderId}
                aria-describedby={errors.orderId ? "track-order-id-error" : undefined}
                placeholder="GLW-XXXXXX"
                className={`${inputClass(errors.orderId)} mt-1.5 font-mono uppercase`}
              />
              {errors.orderId ? (
                <p id="track-order-id-error" role="alert" className="mt-1 text-sm text-red-600">
                  {errors.orderId}
                </p>
              ) : null}
            </div>
            <div>
              <label htmlFor="track-phone" className="text-sm font-medium text-gray-800">
                Mobile number
              </label>
              <input
                id="track-phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "track-phone-error" : undefined}
                placeholder="01712-345678"
                className={`${inputClass(errors.phone)} mt-1.5`}
              />
              {errors.phone ? (
                <p id="track-phone-error" role="alert" className="mt-1 text-sm text-red-600">
                  {errors.phone}
                </p>
              ) : null}
            </div>
          </div>
          <button
            type="submit"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2 sm:w-auto"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Track order
          </button>

          {recent.length > 0 ? (
            <div className="mt-5 border-t border-gray-100 pt-4">
              <p className="text-sm font-medium text-gray-700">Recent orders on this device</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {recent.map((order) => (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => {
                      setOrderId(order.id);
                      setResult(order);
                      setSearched(true);
                      setErrors({});
                    }}
                    className="rounded-full border border-pink-200 bg-pink-50 px-3.5 py-1.5 font-mono text-sm font-medium text-pink-800 transition hover:bg-pink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
                  >
                    {order.id}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </form>

        {searched && !result ? (
          <div
            role="alert"
            className="mt-6 flex gap-3 rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900"
          >
            <PackageSearch className="h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">We couldn&rsquo;t find an order with those details.</p>
              <p className="mt-1">
                Double-check the order ID and phone number. Orders are saved on the device you
                checked out with, so tracking works best on that same device. Still stuck? Call or
                WhatsApp us at {site.whatsappDisplay} ({site.hours}) and we&rsquo;ll look it up for you.
              </p>
            </div>
          </div>
        ) : null}

        {result ? (
          <section
            aria-label={`Order ${result.id}`}
            className="mt-6 rounded-3xl border border-pink-100 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-lg font-semibold text-gray-900">{result.id}</p>
                <p className="text-sm text-gray-500">
                  Placed {formatOrderDate(result.createdAt)} · {result.deliveryMethod} ·{" "}
                  {result.paymentMethod}
                </p>
              </div>
              <StatusBadge status={result.status} />
            </div>

            <div className="py-7">
              <StatusTimeline status={result.status} />
            </div>

            <ul className="divide-y divide-gray-100 border-t border-gray-100">
              {result.items.map((item, i) => (
                <li key={`${item.productId}-${i}`} className="flex justify-between gap-3 py-2.5 text-sm">
                  <span className="text-gray-700">
                    {item.name}{" "}
                    <span className="text-gray-400">× {item.quantity}</span>
                  </span>
                  <span className="font-medium text-gray-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between border-t border-gray-100 pt-3 font-semibold text-gray-900">
              <span>Total</span>
              <span>{formatPrice(result.total)}</span>
            </div>

            <p className="mt-4 text-sm text-gray-600">
              Delivering to {result.customer.name}, {result.customer.address},{" "}
              {result.customer.area}, {result.customer.city}.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/order-confirmation?id=${encodeURIComponent(result.id)}`}
                className="rounded-full border border-pink-700 px-5 py-2.5 text-sm font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
              >
                View invoice
              </Link>
              <Link
                href="/products"
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
              >
                Continue shopping
              </Link>
            </div>
          </section>
        ) : null}

        <p className="mt-6 text-center text-xs text-gray-500">
          Orders placed on this device are shown here. For orders placed elsewhere, message us on
          WhatsApp at {site.whatsappDisplay} with your order ID.
        </p>
      </div>
    </main>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
          <Loader2 className="h-7 w-7 animate-spin text-pink-700" aria-hidden="true" />
        </div>
      }
    >
      <TrackContent />
    </Suspense>
  );
}
