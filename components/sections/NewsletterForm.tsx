"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { saveNewsletterSignupToDb } from "@/lib/db";

export default function NewsletterForm({ variant = "light" }: { variant?: "light" | "dark" }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const dark = variant === "dark";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    try {
      const raw = localStorage.getItem("glowify-newsletter");
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(value)) list.push(value);
      localStorage.setItem("glowify-newsletter", JSON.stringify(list));
      localStorage.setItem("glowify-newsletter-subscribed", "1");
    } catch {
      // Still show success — the signup intent is recorded for this session.
    }
    void saveNewsletterSignupToDb(value);
    setDone(true);
  };

  if (done) {
    return (
      <div role="status" className={`flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm ${dark ? "bg-white/10 text-pink-50" : "bg-pink-50 text-pink-950"}`}>
        <CheckCircle2 className={`mt-0.5 h-5 w-5 shrink-0 ${dark ? "text-pink-200" : "text-pink-700"}`} aria-hidden />
        <p>
          You are in. Use code{" "}
          <strong className={`rounded px-1.5 py-0.5 font-mono ${dark ? "bg-white text-pink-900" : "bg-white text-pink-800 ring-1 ring-pink-200"}`}>GLOW10</strong>{" "}
          for 10% off your first order.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor={dark ? "newsletter-email-footer" : "newsletter-email"} className="sr-only">
        Email address for the Glowify newsletter
      </label>
      <div className={`flex overflow-hidden rounded-full border-2 ${dark ? "border-pink-300/60 bg-white" : "border-pink-200 bg-white"} focus-within:border-pink-600`}>
        <input
          id={dark ? "newsletter-email-footer" : "newsletter-email"}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-invalid={!!error}
          className="w-full min-w-0 px-4 py-2.5 text-[15px] text-gray-900 outline-none placeholder:text-gray-500"
        />
        <button
          type="submit"
          className="shrink-0 bg-pink-700 px-5 text-sm font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-pink-900"
        >
          Join
        </button>
      </div>
      {error && (
        <p role="alert" className={`mt-2 text-sm font-medium ${dark ? "text-pink-200" : "text-red-700"}`}>
          {error}
        </p>
      )}
      <p className={`mt-2 text-xs ${dark ? "text-pink-200" : "text-gray-600"}`}>
        One thoughtful email a week. No spam, unsubscribe anytime.
      </p>
    </form>
  );
}
