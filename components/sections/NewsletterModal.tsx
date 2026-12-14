"use client";

import { useEffect, useRef, useState } from "react";
import { Leaf, X } from "lucide-react";
import NewsletterForm from "@/components/sections/NewsletterForm";

const DISMISS_KEY = "glowify-newsletter-modal-dismissed";

export default function NewsletterModal() {
  const [open, setOpen] = useState(false);
  const shownRef = useRef(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) || localStorage.getItem("glowify-newsletter-subscribed")) return;
    } catch {
      return;
    }
    const show = () => {
      if (shownRef.current) return;
      shownRef.current = true;
      setOpen(true);
    };
    // One gentle invitation: after 25 seconds, or when the cursor leaves
    // toward the top of the window (exit intent) — whichever comes first.
    const timer = window.setTimeout(show, 25_000);
    const onLeave = (e: MouseEvent) => {
      if (e.clientY <= 8 && !e.relatedTarget) show();
    };
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const dismiss = () => {
    setOpen(false);
    try { localStorage.setItem(DISMISS_KEY, "1"); } catch { /* ignore */ }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") dismiss(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-pink-950/50 p-4" onClick={dismiss}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="newsletter-modal-title"
        className="relative w-full max-w-md rounded-[2rem] bg-white p-7 shadow-2xl sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" aria-label="Close newsletter offer" onClick={dismiss} autoFocus
          className="absolute right-4 top-4 rounded-full p-2 text-gray-600 transition hover:bg-pink-50 hover:text-pink-900 focus-visible:outline-2 focus-visible:outline-pink-700">
          <X className="h-5 w-5" />
        </button>
        <span className="grid h-12 w-12 place-items-center rounded-full bg-pink-50 text-pink-700">
          <Leaf className="h-6 w-6" aria-hidden />
        </span>
        <h2 id="newsletter-modal-title" className="mt-4 font-display text-3xl font-bold text-pink-950">
          10% off your first order
        </h2>
        <p className="mt-2 leading-relaxed text-gray-700">
          Join Glowify Club for skincare tips that respect your time — one email a week,
          plus your welcome code straight away.
        </p>
        <div className="mt-5">
          <NewsletterForm />
        </div>
        <button type="button" onClick={dismiss}
          className="mt-4 text-sm font-medium text-gray-600 underline-offset-4 hover:text-pink-900 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
          No thanks, I will pay full price
        </button>
      </div>
    </div>
  );
}
