import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight, Beaker, Droplets, Leaf, ShieldCheck, Sparkles,
  Sun, Target, Truck, Waves, Wind,
} from "lucide-react";
import Hero from "@/components/sections/Hero";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import BeforeAfter from "@/components/sections/BeforeAfter";
import Testimonials from "@/components/sections/Testimonials";
import NewsletterForm from "@/components/sections/NewsletterForm";
import { articles, formatArticleDate } from "@/lib/blog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Glowify — Gentle Skincare for a Natural Glow",
  description:
    "Shop gentle, effective skincare: hydrating serums, ceramide barrier creams, vitamin C and SPF 50 with no white cast. Free shipping over $50, cash on delivery, bKash and Nagad accepted.",
  openGraph: {
    title: "Glowify — Gentle Skincare for a Natural Glow",
    description: "Barrier-friendly skincare with proven ingredients. Free shipping over $50.",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "Glowify skincare" }],
  },
};

const CONCERNS = [
  { name: "Dryness", text: "Hydration that lasts", icon: Droplets },
  { name: "Acne", text: "Calm, clearer skin", icon: Target },
  { name: "Dark Spots", text: "Even, brighter tone", icon: Sun },
  { name: "Dullness", text: "Bring back the glow", icon: Sparkles },
  { name: "Pores", text: "Refined, balanced", icon: Waves },
  { name: "Sensitivity", text: "Gentle barrier care", icon: Wind },
];

const BENEFITS = [
  {
    icon: Leaf,
    title: "Gentle by design",
    text: "Barrier-friendly bases and fragrance-conscious options, made for skin that reacts easily.",
  },
  {
    icon: Beaker,
    title: "Proven ingredients",
    text: "Niacinamide, ceramides and vitamin C at thoughtful levels — no filler claims, no mystery blends.",
  },
  {
    icon: ShieldCheck,
    title: "Cruelty-free, always",
    text: "None of our formulas are tested on animals, and every ingredient list is printed in full.",
  },
  {
    icon: Truck,
    title: "Easy delivery & returns",
    text: `Free shipping over $${site.freeShippingThreshold}, cash on delivery, and 30-day returns on unopened products.`,
  },
];

export default function HomePage() {
  return (
    <main>
      <Hero />

      <section aria-labelledby="concerns-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <p className="text-sm font-bold uppercase tracking-wider text-pink-800">Start with your skin</p>
        <h2 id="concerns-heading" className="mt-1 font-display text-3xl font-bold text-pink-950 sm:text-4xl">
          Shop by concern
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {CONCERNS.map((c) => (
            <Link
              key={c.name}
              href={`/products?concern=${encodeURIComponent(c.name)}`}
              className="group rounded-3xl border border-pink-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-pink-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
            >
              <span className="grid h-11 w-11 place-items-center rounded-full bg-pink-50 text-pink-700 transition group-hover:bg-pink-700 group-hover:text-white">
                <c.icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="mt-3 block font-semibold text-pink-950">{c.name}</span>
              <span className="mt-0.5 block text-sm text-gray-600">{c.text}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="border-y border-pink-100 bg-white">
        <FeaturedProducts />
      </div>

      <section aria-labelledby="why-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <h2 id="why-heading" className="text-center font-display text-3xl font-bold text-pink-950 sm:text-4xl">
          Why Glowify
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <div key={b.title} className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-pink-50 text-pink-700">
                <b.icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-semibold text-pink-950">{b.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-700">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="border-y border-pink-100 bg-white">
        <BeforeAfter />
      </div>

      <Testimonials />

      <section aria-labelledby="blog-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-pink-800">From the blog</p>
            <h2 id="blog-heading" className="mt-1 font-display text-3xl font-bold text-pink-950 sm:text-4xl">
              Skincare, explained simply
            </h2>
          </div>
          <Link href="/blog"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 font-semibold text-pink-900 ring-2 ring-pink-200 transition hover:ring-pink-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
            All articles <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {articles.slice(0, 3).map((a) => (
            <article key={a.slug} className="flex h-full flex-col overflow-hidden rounded-3xl border border-pink-100 bg-white shadow-sm transition hover:shadow-md">
              <div className="flex h-32 items-end p-5" style={{ backgroundColor: a.accent }}>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-pink-900">{a.category}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-xl font-bold leading-snug text-pink-950">
                  <Link href={`/blog/${a.slug}`} className="hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700">
                    {a.title}
                  </Link>
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-700">{a.excerpt}</p>
                <p className="mt-4 text-xs font-medium text-gray-500">
                  {formatArticleDate(a.date)} · {a.readTime}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="newsletter-heading" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-24">
        <div className="rounded-[2rem] bg-pink-900 px-6 py-12 text-center sm:px-12">
          <h2 id="newsletter-heading" className="font-display text-3xl font-bold text-white sm:text-4xl">
            Join Glowify Club, save 10%
          </h2>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-pink-100">
            One thoughtful email a week — routines, ingredient guides and member offers.
            Your welcome code arrives as soon as you join.
          </p>
          <div className="mx-auto mt-7 max-w-md text-left">
            <NewsletterForm variant="dark" />
          </div>
        </div>
      </section>
    </main>
  );
}
