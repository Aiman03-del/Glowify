"use client";

// Shared order display pieces: status badge + delivery timeline.
// Used by order confirmation, track-order, and the account page.

import { Check, Package, Truck, Home, ClipboardCheck, XCircle } from "lucide-react";
import type { OrderStatus } from "@/lib/orders";
import { cn } from "@/lib/utils";

export const ORDER_STEPS: { status: OrderStatus; label: string; hint: string }[] = [
  { status: "Pending", label: "Order placed", hint: "We've received your order" },
  { status: "Confirmed", label: "Confirmed", hint: "We're preparing your parcel" },
  { status: "Shipped", label: "Shipped", hint: "On its way to you" },
  { status: "Delivered", label: "Delivered", hint: "Enjoy your glow" },
];

const STEP_ICONS = [ClipboardCheck, Package, Truck, Home];

export function StatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    Pending: "bg-amber-50 text-amber-800 border-amber-200",
    Confirmed: "bg-sky-50 text-sky-800 border-sky-200",
    Shipped: "bg-violet-50 text-violet-800 border-violet-200",
    Delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
    Cancelled: "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[status],
      )}
    >
      {status}
    </span>
  );
}

export function StatusTimeline({ status }: { status: OrderStatus }) {
  if (status === "Cancelled") {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
        <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
        This order was cancelled. If that wasn&rsquo;t you, please contact us.
      </p>
    );
  }

  const currentIndex = ORDER_STEPS.findIndex((s) => s.status === status);

  return (
    <ol className="grid grid-cols-4 gap-1" aria-label={`Order status: ${status}`}>
      {ORDER_STEPS.map((step, i) => {
        const done = i < currentIndex;
        const current = i === currentIndex;
        const Icon = STEP_ICONS[i];
        return (
          <li key={step.status} className="relative flex flex-col items-center text-center">
            {i > 0 ? (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute right-1/2 top-5 h-0.5 w-full -translate-y-1/2",
                  i <= currentIndex ? "bg-pink-700" : "bg-gray-200",
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2",
                done || current
                  ? "border-pink-700 bg-pink-700 text-white"
                  : "border-gray-200 bg-white text-gray-400",
                current && "ring-4 ring-pink-100",
              )}
            >
              {done ? (
                <Check className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Icon className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <span
              className={cn(
                "mt-2 text-xs font-semibold sm:text-sm",
                done || current ? "text-gray-900" : "text-gray-400",
              )}
              aria-current={current ? "step" : undefined}
            >
              {step.label}
            </span>
            <span className="mt-0.5 hidden text-xs text-gray-500 sm:block">{step.hint}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatOrderDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${formatOrderDate(iso)}, ${date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  })}`;
}
