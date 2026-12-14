"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, Mail, MessageCircle, X } from "lucide-react";
import { formatPrice, site } from "@/lib/site";

const FAQS: { q: string; a: string }[] = [
  {
    q: "How much is delivery?",
    a: `Inside Dhaka ${formatPrice(site.delivery.insideDhaka)}, outside Dhaka ${formatPrice(site.delivery.outsideDhaka)}, express ${formatPrice(site.delivery.express)}. Orders over $${site.freeShippingThreshold} ship free. Most orders arrive in 2–4 working days.`,
  },
  {
    q: "How do I pay?",
    a: "Cash on delivery anywhere in Bangladesh, plus bKash and Nagad. You can also pay by card at checkout. For cash on delivery, please keep the exact amount ready for the courier.",
  },
  {
    q: "Can I return a product?",
    a: "Yes — unopened products can be returned within 30 days for a refund or exchange. If anything arrives damaged or wrong, tell us within 48 hours and we will replace it free of charge.",
  },
  {
    q: "How do I track my order?",
    a: "Use the Track Order page with the order ID from your confirmation (it starts with GLW-). We also send updates on WhatsApp when your parcel is handed to the courier.",
  },
  {
    q: "Which product is right for my skin?",
    a: "Take our 1-minute Skin Quiz and we will match products to your skin type and concerns. Still unsure? Message us on WhatsApp with a photo of your current routine and we will help.",
  },
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Glowify help chat"
          className="flex max-h-[min(34rem,calc(100dvh-7rem))] w-[min(22rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-pink-100 bg-white shadow-2xl"
        >
          <div className="flex items-center gap-3 bg-pink-900 px-5 py-4 text-white">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-pink-700 font-display text-lg font-bold">G</span>
            <div className="min-w-0">
              <p className="font-semibold leading-tight">Glowify Support</p>
              <p className="text-xs text-pink-200">{site.hours} · replies within a few hours</p>
            </div>
            <button type="button" aria-label="Close chat" onClick={() => setOpen(false)}
              className="ml-auto rounded-full p-1.5 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-pink-300">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="overflow-y-auto px-5 py-4">
            {active === null ? (
              <>
                <p className="text-[15px] leading-relaxed text-gray-700">
                  Hello! Ask us anything about products, delivery or your order. Tap a question to start:
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {FAQS.map((f, i) => (
                    <button key={f.q} type="button" onClick={() => setActive(i)}
                      className="rounded-2xl border border-pink-200 bg-pink-50 px-4 py-2.5 text-left text-sm font-semibold text-pink-950 transition hover:border-pink-400 hover:bg-pink-100 focus-visible:outline-2 focus-visible:outline-pink-700">
                      {f.q}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <button type="button" onClick={() => setActive(null)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
                  <ChevronLeft className="h-4 w-4" aria-hidden /> All questions
                </button>
                <p className="mt-3 rounded-2xl bg-pink-700 px-4 py-2.5 text-sm font-semibold text-white">{FAQS[active].q}</p>
                <p className="mt-2 rounded-2xl bg-pink-50 px-4 py-3 text-sm leading-relaxed text-gray-800">{FAQS[active].a}</p>
                {active === 3 && (
                  <Link href="/track-order" onClick={() => setOpen(false)}
                    className="mt-3 inline-block rounded-full bg-pink-700 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
                    Track my order
                  </Link>
                )}
                {active === 4 && (
                  <Link href="/quiz" onClick={() => setOpen(false)}
                    className="mt-3 inline-block rounded-full bg-pink-700 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
                    Take the Skin Quiz
                  </Link>
                )}
              </>
            )}
          </div>

          <div className="border-t border-pink-100 px-5 py-4">
            <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hello Glowify, I have a question.")}`}
              target="_blank" rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
              <MessageCircle className="h-4 w-4" aria-hidden /> Chat on WhatsApp
            </a>
            <p className="mt-3 text-center text-sm text-gray-600">
              Prefer email?{" "}
              <Link href="/contact" onClick={() => setOpen(false)} className="inline-flex items-center gap-1 font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
                <Mail className="h-3.5 w-3.5" aria-hidden /> Contact us
              </Link>
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-label={open ? "Close help chat" : "Open help chat"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="grid h-14 w-14 place-items-center rounded-full bg-pink-700 text-white shadow-lg shadow-pink-900/25 transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}
