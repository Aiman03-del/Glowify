"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { CheckCircle2, Clock, HelpCircle, Mail, MapPin, MessageCircle, Send } from "lucide-react";
import { site } from "@/lib/site";
import { saveContactMessageToDb } from "@/lib/db";

const SUBJECTS = ["Order help", "Product advice", "Delivery question", "Return or refund", "Something else"];

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: SUBJECTS[0], message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = "Please tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = "Please enter a valid email so we can reply.";
    if (form.message.trim().length < 10) next.message = "Please write a little more (at least 10 characters).";
    setErrors(next);
    if (Object.keys(next).length) return;
    try {
      const raw = localStorage.getItem("glowify-messages");
      const list = raw ? JSON.parse(raw) : [];
      list.unshift({ ...form, createdAt: new Date().toISOString() });
      localStorage.setItem("glowify-messages", JSON.stringify(list));
    } catch { /* message still counts as sent for this session */ }
    void saveContactMessageToDb({ name: form.name.trim(), email: form.email.trim(), subject: form.subject, message: form.message.trim() });
    setSent(true);
  };

  const inputCls = (bad?: string) =>
    `w-full rounded-2xl border-2 bg-white px-4 py-3 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-pink-600 ${bad ? "border-red-400" : "border-pink-200"}`;

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-sm font-bold uppercase tracking-wider text-pink-800">Contact</p>
      <h1 className="mt-1 font-display text-4xl font-bold text-pink-950 sm:text-5xl">We are happy to help</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-gray-700">
        Questions about an order, a product, or which serum suits your skin? Message us here,
        on WhatsApp, or by email — a real person replies, usually within a few working hours.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Mail, title: "Email us", body: site.email, href: `mailto:${site.email}` },
          { icon: MessageCircle, title: "WhatsApp", body: site.whatsappDisplay, href: `https://wa.me/${site.whatsapp}` },
          { icon: MapPin, title: "Where we are", body: site.address },
          { icon: Clock, title: "Support hours", body: site.hours },
        ].map((c) => (
          <div key={c.title} className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-pink-50 text-pink-700">
              <c.icon className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="mt-3 font-semibold text-pink-950">{c.title}</h2>
            {c.href ? (
              <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
                className="mt-0.5 block break-words text-[15px] font-medium text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
                {c.body}
              </a>
            ) : (
              <p className="mt-0.5 text-[15px] text-gray-700">{c.body}</p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="message-heading" className="rounded-[2rem] border border-pink-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 id="message-heading" className="font-display text-2xl font-bold text-pink-950">Send a message</h2>
          {sent ? (
            <div role="status" className="mt-6 rounded-3xl bg-pink-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-pink-700" aria-hidden />
              <p className="mt-3 text-lg font-semibold text-pink-950">Message received, {form.name.split(" ")[0]}.</p>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-gray-700">
                We will reply to {form.email} within one working day ({site.hours}).
                For anything urgent, WhatsApp is fastest.
              </p>
              <button type="button" onClick={() => { setSent(false); setForm({ name: "", email: "", subject: SUBJECTS[0], message: "" }); }}
                className="mt-5 rounded-full bg-pink-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-gray-800">Your name</label>
                  <input id="contact-name" autoComplete="name" value={form.name} onChange={set("name")}
                    placeholder="e.g. Farhana Rahman" aria-invalid={!!errors.name} className={inputCls(errors.name)} />
                  {errors.name && <p role="alert" className="mt-1.5 text-sm font-medium text-red-700">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-gray-800">Email</label>
                  <input id="contact-email" type="email" autoComplete="email" value={form.email} onChange={set("email")}
                    placeholder="you@example.com" aria-invalid={!!errors.email} className={inputCls(errors.email)} />
                  {errors.email && <p role="alert" className="mt-1.5 text-sm font-medium text-red-700">{errors.email}</p>}
                </div>
              </div>
              <div>
                <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-semibold text-gray-800">Subject</label>
                <select id="contact-subject" value={form.subject} onChange={set("subject")} className={inputCls()}>
                  {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-gray-800">Message</label>
                <textarea id="contact-message" rows={5} value={form.message} onChange={set("message")}
                  placeholder="Tell us what you need. If it is about an order, include your order ID (GLW-…)."
                  aria-invalid={!!errors.message} className={`${inputCls(errors.message)} resize-y`} />
                {errors.message && <p role="alert" className="mt-1.5 text-sm font-medium text-red-700">{errors.message}</p>}
              </div>
              <button type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-pink-700 px-7 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
                <Send className="h-4 w-4" aria-hidden /> Send message
              </button>
              <p className="text-sm text-gray-600">
                Prefer your own email app? Write to{" "}
                <a href={`mailto:${site.email}?subject=${encodeURIComponent(form.subject)}`}
                  className="font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
                  {site.email}
                </a>.
              </p>
            </form>
          )}
        </section>

        <div className="space-y-6">
          <section aria-labelledby="visit-heading" className="overflow-hidden rounded-[2rem] border border-pink-100 bg-white shadow-sm">
            <div className="p-6 sm:p-8">
              <h2 id="visit-heading" className="font-display text-2xl font-bold text-pink-950">Based in {site.address}</h2>
              <p className="mt-2 leading-relaxed text-gray-700">
                We are an online store, dispatching orders from Dhaka {site.hours.toLowerCase()}.
                That keeps our prices fair and delivery fast anywhere in Bangladesh.
              </p>
            </div>
            <iframe
              title="Map of Dhaka, Bangladesh"
              src="https://www.openstreetmap.org/export/embed.html?bbox=90.3200%2C23.6800%2C90.5100%2C23.9000&layer=mapnik&marker=23.8103%2C90.4125"
              className="h-64 w-full border-0"
              loading="lazy"
            />
          </section>
          <section className="rounded-[2rem] bg-[#fff5f8] p-6 sm:p-8">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-pink-950">
              <HelpCircle className="h-6 w-6 text-pink-700" aria-hidden /> Quick answers
            </h2>
            <p className="mt-2 leading-relaxed text-gray-700">
              Delivery charges, returns, payment options and order tracking are covered in our
              FAQ — most questions are answered there in under a minute.
            </p>
            <Link href="/faq"
              className="mt-5 inline-block rounded-full bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
              Read the FAQ
            </Link>
          </section>
        </div>
      </div>
    </main>
  );
}
