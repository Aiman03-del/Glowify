import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { articles, formatArticleDate, getArticle } from "@/lib/blog";
import { findProduct, type Product } from "@/lib/products";
import { fetchProductsServer } from "@/lib/productsServer";
import ProductCard from "@/components/product/ProductCard";

export const dynamicParams = false;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      publishedTime: article.date,
      images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "Glowify skincare" }],
    },
  };
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const catalog = await fetchProductsServer();
  const related = article.relatedProductIds
    .map((id) => findProduct(catalog, id))
    .filter((p): p is Product => Boolean(p));
  const more = articles.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <article className="mx-auto max-w-3xl">
        <Link href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
          <ArrowLeft className="h-4 w-4" aria-hidden /> All articles
        </Link>
        <p className="mt-6">
          <span className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide text-pink-950" style={{ backgroundColor: article.accent }}>
            {article.category}
          </span>
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-pink-950 sm:text-5xl">{article.title}</h1>
        <p className="mt-4 text-[15px] font-medium text-gray-600">
          {formatArticleDate(article.date)} · {article.readTime} · Glowify team
        </p>
        <p className="mt-6 border-l-4 border-pink-300 pl-5 text-lg leading-relaxed text-gray-800">{article.excerpt}</p>

        <div className="mt-8">
          {article.body.map((section, i) => (
            <section key={i}>
              {section.heading && (
                <h2 className="mb-3 mt-9 font-display text-2xl font-bold text-pink-950 sm:text-3xl">{section.heading}</h2>
              )}
              {section.paragraphs.map((p) => (
                <p key={p.slice(0, 40)} className="mb-4 text-[17px] leading-[1.75] text-gray-800">{p}</p>
              ))}
            </section>
          ))}
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mx-auto mt-16 max-w-5xl">
          <h2 id="related-heading" className="font-display text-3xl font-bold text-pink-950">Mentioned in this article</h2>
          <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
            {related.map((p) => (
              <ProductCard key={p!.id} product={p!} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="more-heading" className="mx-auto mt-16 max-w-5xl">
        <h2 id="more-heading" className="font-display text-3xl font-bold text-pink-950">Keep reading</h2>
        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {more.map((a) => (
            <article key={a.slug} className="flex h-full flex-col overflow-hidden rounded-3xl border border-pink-100 bg-white shadow-sm transition hover:shadow-md">
              <div className="flex h-24 items-end p-4" style={{ backgroundColor: a.accent }}>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-pink-900">{a.category}</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-lg font-bold leading-snug text-pink-950">
                  <Link href={`/blog/${a.slug}`} className="hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700">
                    {a.title}
                  </Link>
                </h3>
                <p className="mt-3 text-xs font-medium text-gray-500">{formatArticleDate(a.date)} · {a.readTime}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
