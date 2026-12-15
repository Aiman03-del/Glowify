"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, MapPin, PackageSearch, Printer } from "lucide-react";

import { findOrder, type Order } from "@/lib/orders";
import { fetchOrderFromDb } from "@/lib/db";
import { findProduct } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";
import { formatPrice, site } from "@/lib/site";
import { StatusBadge, StatusTimeline, formatOrderDate, formatOrderDateTime } from "@/components/checkout/orderUi";

function estimatedDelivery(order: Order): string {
  const placed = new Date(order.createdAt);
  const method = order.deliveryMethod.toLowerCase();
  const [minDays, maxDays] = method.includes("express")
    ? [1, 1]
    : method.includes("outside")
      ? [2, 4]
      : [1, 2];
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const from = new Date(placed);
  from.setDate(from.getDate() + minDays);
  if (minDays === maxDays) return fmt(from);
  const to = new Date(placed);
  to.setDate(to.getDate() + maxDays);
  return `${fmt(from)} – ${fmt(to)}`;
}

function PaymentInstructions({ order }: { order: Order }) {
  const method = order.paymentMethod.toLowerCase();
  if (method.includes("bkash") || method.includes("nagad")) {
    const name = method.includes("bkash") ? "bKash" : "Nagad";
    const number = method.includes("bkash") ? site.mobileBanking.bkash : site.mobileBanking.nagad;
    return (
      <div className="rounded-2xl bg-pink-50 px-4 py-3.5 text-sm text-pink-900">
        <p className="font-semibold">{name} payment</p>
        <p className="mt-1">
          We recorded your payment of <strong>{formatPrice(order.total)}</strong> to our {name}{" "}
          number <strong>{number}</strong>
          {order.paymentNote ? (
            <>
              {" "}
              ({order.paymentNote})
            </>
          ) : null}
          . We&rsquo;ll verify it and call {order.customer.phone} to confirm before dispatch. If you
          haven&rsquo;t sent it yet, please send it now using your order ID as the reference.
        </p>
      </div>
    );
  }
  if (method.includes("card")) {
    return (
      <div className="rounded-2xl bg-pink-50 px-4 py-3.5 text-sm text-pink-900">
        <p className="font-semibold">Card payment (Stripe test mode)</p>
        <p className="mt-1">
          Your test payment of <strong>{formatPrice(order.total)}</strong> went through
          {order.paymentNote ? <> ({order.paymentNote})</> : null}. As this was a test-mode
          payment, no real charge was made to any card.
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-pink-50 px-4 py-3.5 text-sm text-pink-900">
      <p className="font-semibold">Cash on delivery</p>
      <p className="mt-1">
        Please keep <strong>{formatPrice(order.total)}</strong> ready for the delivery rider.
        We&rsquo;ll call {order.customer.phone} to confirm your order before dispatch.
      </p>
    </div>
  );
}

function ConfirmationContent() {
  const { products } = useProducts();
  const getProductById = (id: number) => findProduct(products, id);

  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  useEffect(() => {
    let live = true;
    const local = id ? findOrder(id) : undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- local cache read after mount
    if (local) { setOrder(local); return; }
    fetchOrderFromDb(id).then((remote) => { if (live) setOrder(remote); });
    return () => { live = false; };
  }, [id]);

  if (order === undefined) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading your order">
        <Loader2 className="h-7 w-7 animate-spin text-pink-700" aria-hidden="true" />
      </div>
    );
  }

  if (!order) {
    return (
      <main className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-pink-50">
          <PackageSearch className="h-8 w-8 text-pink-700" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold text-gray-900">We couldn&rsquo;t find that order</h1>
        <p className="mt-2 text-sm text-gray-600">
          {id ? (
            <>
              We couldn&rsquo;t find an order with ID <strong>{id}</strong>. Please check the ID, or
              track it with your order ID and phone number.
            </>
          ) : (
            "This page needs an order ID. You can look your order up on the tracking page."
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/track-order"
            className="rounded-full bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2"
          >
            Track an order
          </Link>
          <Link
            href="/products"
            className="rounded-full border border-pink-700 px-6 py-3 font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
          >
            Continue shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-pink-50/40 py-10 print:bg-white print:py-0">
      {/* Keep the printed invoice clean: hide site chrome. */}
      <style>{`@media print { header, footer { display: none !important; } }`}</style>
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center print:hidden">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" aria-hidden="true" />
          <h1 className="mt-3 text-3xl font-semibold text-gray-900">Thank you, {order.customer.name.split(" ")[0]}!</h1>
          <p className="mt-2 text-gray-600">
            Your order <strong className="text-gray-900">{order.id}</strong> is placed. We&rsquo;ll call{" "}
            {order.customer.phone} to confirm, and a summary is on its way to {order.customer.email}.
          </p>
        </div>

        <section
          aria-label="Order invoice"
          className="mt-8 rounded-3xl border border-pink-100 bg-white p-6 shadow-sm print:mt-0 print:rounded-none print:border-0 print:shadow-none sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-5">
            <div>
              <p className="text-xl font-semibold text-gray-900">{site.name}</p>
              <p className="text-sm text-gray-500">
                {site.address} · {site.email} · {site.whatsappDisplay}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Order</p>
              <p className="font-mono text-lg font-semibold text-gray-900">{order.id}</p>
              <p className="text-sm text-gray-500">{formatOrderDateTime(order.createdAt)}</p>
              <div className="mt-1.5 print:hidden">
                <StatusBadge status={order.status} />
              </div>
            </div>
          </div>

          <div className="py-6 print:hidden">
            <StatusTimeline status={order.status} />
          </div>

          <h2 className="text-base font-semibold text-gray-900">Items</h2>
          <ul className="mt-3 divide-y divide-gray-100">
            {order.items.map((item, i) => (
              <li key={`${item.productId}-${i}`} className="flex items-center gap-3 py-3">
                {(getProductById(item.productId)?.images[0] || item.image) ? (
                  <Image
                    src={getProductById(item.productId)?.images[0] || item.image!}
                    alt=""
                    width={48}
                    height={48}
                    className="h-12 w-12 shrink-0 rounded-xl border border-pink-50 object-cover print:hidden"
                  />
                ) : null}
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900">{item.name}</p>
                  {item.options && Object.keys(item.options).length > 0 ? (
                    <p className="text-xs text-gray-500">
                      {Object.entries(item.options)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(" · ")}
                    </p>
                  ) : null}
                  <p className="text-sm text-gray-500">
                    {formatPrice(item.price)} × {item.quantity}
                  </p>
                </div>
                <p className="font-semibold text-gray-900">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm text-gray-700">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="font-medium text-gray-900">{formatPrice(order.subtotal)}</dd>
            </div>
            {order.discount > 0 ? (
              <div className="flex justify-between text-emerald-700">
                <dt>Discount{order.promoCode ? ` (${order.promoCode})` : ""}</dt>
                <dd className="font-medium">−{formatPrice(order.discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt>Delivery · {order.deliveryMethod}</dt>
              <dd className="font-medium text-gray-900">
                {order.deliveryCharge === 0 ? "Free" : formatPrice(order.deliveryCharge)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-gray-100 pt-3 text-base font-semibold text-gray-900">
              <dt>Total</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-gray-100 px-4 py-3.5 text-sm">
              <p className="flex items-center gap-1.5 font-semibold text-gray-900">
                <MapPin className="h-4 w-4 text-pink-700" aria-hidden="true" /> Deliver to
              </p>
              <p className="mt-1.5 text-gray-600">
                {order.customer.name}
                <br />
                {order.customer.address}, {order.customer.area}, {order.customer.city}
                <br />
                {order.customer.phone}
              </p>
              {order.customer.note ? (
                <p className="mt-2 text-gray-500">Note: {order.customer.note}</p>
              ) : null}
            </div>
            <div className="rounded-2xl border border-gray-100 px-4 py-3.5 text-sm">
              <p className="font-semibold text-gray-900">Delivery &amp; payment</p>
              <p className="mt-1.5 text-gray-600">
                {order.deliveryMethod} · estimated {estimatedDelivery(order)}
                <br />
                {order.paymentMethod}
                {order.paymentNote ? (
                  <>
                    <br />
                    <span className="text-gray-500">{order.paymentNote}</span>
                  </>
                ) : null}
                <br />
                Placed {formatOrderDate(order.createdAt)}
              </p>
            </div>
          </div>

          <div className="mt-4 print:hidden">
            <PaymentInstructions order={order} />
          </div>
        </section>

        <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
          <Link
            href={`/track-order?id=${encodeURIComponent(order.id)}`}
            className="rounded-full bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2"
          >
            Track this order
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-pink-700 px-6 py-3 font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print invoice
          </button>
          <Link
            href="/products"
            className="rounded-full px-6 py-3 font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
          <Loader2 className="h-7 w-7 animate-spin text-pink-700" aria-hidden="true" />
        </div>
      }
    >
      <ConfirmationContent />
    </Suspense>
  );
}
