import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { articles, formatArticleDate } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Skincare Blog",
  description:
    "Honest skincare guides from Glowify — routines for humid weather, ingredient explainers and realistic timelines for results.",
};

export default function BlogPage() {
  const [first, ...rest] = articles;
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-sm font-bold uppercase tracking-wider text-pink-800">The Glowify blog</p>
      <h1 className="mt-1 font-display text-4xl font-bold text-pink-950 sm:text-5xl">Skincare, explained simply</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-gray-700">
        No miracle claims, no twelve-step routines. Practical guides written for real skin,
        real weather and real schedules.
      </p>

      <article className="mt-10 grid overflow-hidden rounded-[2rem] border border-pink-100 bg-white shadow-sm md:grid-cols-2">
        <div className="flex min-h-56 items-end p-7" style={{ backgroundColor: first.accent }}>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-pink-900">
            Latest · {first.category}
          </span>
        </div>
        <div className="flex flex-col p-7 sm:p-9">
          <h2 className="font-display text-3xl font-bold leading-tight text-pink-950">
            <Link href={`/blog/${first.slug}`} className="hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700">
              {first.title}
            </Link>
          </h2>
          <p className="mt-3 flex-1 leading-relaxed text-gray-700">{first.excerpt}</p>
          <p className="mt-5 text-sm font-medium text-gray-500">
            {formatArticleDate(first.date)} · {first.readTime}
          </p>
          <Link href={`/blog/${first.slug}`}
            className="mt-4 inline-flex w-fit items-center gap-1.5 font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
            Read article <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </article>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((a) => (
          <article key={a.slug} className="flex h-full flex-col overflow-hidden rounded-3xl border border-pink-100 bg-white shadow-sm transition hover:shadow-md">
            <div className="flex h-32 items-end p-5" style={{ backgroundColor: a.accent }}>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-pink-900">{a.category}</span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h2 className="font-display text-xl font-bold leading-snug text-pink-950">
                <Link href={`/blog/${a.slug}`} className="hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700">
                  {a.title}
                </Link>
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-700">{a.excerpt}</p>
              <p className="mt-4 text-xs font-medium text-gray-500">
                {formatArticleDate(a.date)} · {a.readTime}
              </p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
