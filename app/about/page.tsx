import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Beaker, HeartHandshake, Leaf, ShieldCheck } from "lucide-react";
import { fetchProductsServer } from "@/lib/productsServer";

export const metadata: Metadata = {
  title: "About Glowify",
  description:
    "Glowify makes gentle, barrier-friendly skincare for humid climates — proven ingredients, honest timelines, cruelty-free formulas and prices that make sense.",
};

const VALUES = [
  {
    icon: Leaf,
    title: "Gentle first",
    text: "If a formula irritates sensitive skin, it does not ship. We would rather sell you three calm products than ten aggressive ones.",
  },
  {
    icon: Beaker,
    title: "Ingredients with evidence",
    text: "Niacinamide, ceramides, vitamin C, panthenol — ingredients with real research behind them, at levels that actually do something.",
  },
  {
    icon: HeartHandshake,
    title: "Honest timelines",
    text: "Skin renews in weeks, not days. We tell you how long results really take, even when a faster promise would sell more.",
  },
  {
    icon: ShieldCheck,
    title: "Cruelty-free & transparent",
    text: "No animal testing, full ingredient lists on every product, and no hidden charges at checkout.",
  },
];

export default async function AboutPage() {
  const products = await fetchProductsServer();
  const totalReviews = products.reduce((a, p) => a + p.reviewCount, 0);
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-pink-800">Our story</p>
          <h1 className="mt-2 font-display text-4xl font-bold leading-tight text-pink-950 sm:text-5xl">
            Skincare made for real skin, in a real climate
          </h1>
          <p className="mt-5 leading-relaxed text-gray-700">
            Glowify started with a frustration many of us share: shelves full of imported
            products designed for dry, cold climates, promising overnight transformations —
            and leaving sensitive, humid-weather skin stinging, shiny or covered in white cast.
          </p>
          <p className="mt-4 leading-relaxed text-gray-700">
            So we built a small range the other way around. Every Glowify formula starts with
            the skin barrier, uses ingredients with solid evidence behind them, and is tested
            for how it behaves in heat, humidity and city dust. Twelve products, each with a
            clear job, designed to work together in a routine you can finish in five minutes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
              Shop the collection <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/quiz"
              className="rounded-full bg-white px-6 py-3 font-semibold text-pink-900 ring-2 ring-pink-200 transition hover:ring-pink-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
              Take the Skin Quiz
            </Link>
          </div>
        </div>
        <div className="relative aspect-[900/760] overflow-hidden rounded-[2rem] shadow-xl shadow-pink-900/10 ring-1 ring-pink-100">
          <Image src="/assets/products/rose-water-toner.jpg" alt="Glowify Rose Water Toner with rose petals"
            fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
        </div>
      </div>

      <dl className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { value: "25,000+", label: "customers across Bangladesh" },
          ...(totalReviews > 0
            ? [{ value: totalReviews.toLocaleString(), label: "verified product reviews" }]
            : [{ value: "COD", label: "cash on delivery available" }]),
          { value: String(products.length), label: "focused, hardworking products" },
          { value: "100%", label: "cruelty-free formulas" },
        ].map((s) => (
          <div key={s.label} className="rounded-3xl border border-pink-100 bg-white p-6 text-center shadow-sm">
            <dd className="font-display text-3xl font-bold text-pink-800">{s.value}</dd>
            <dt className="mt-1 text-sm text-gray-600">{s.label}</dt>
          </div>
        ))}
      </dl>

      <section aria-labelledby="values-heading" className="mt-16">
        <h2 id="values-heading" className="font-display text-3xl font-bold text-pink-950 sm:text-4xl">What we stand for</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-pink-50 text-pink-700">
                <v.icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-semibold text-pink-950">{v.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-700">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="philosophy-heading" className="mt-16 grid gap-8 rounded-[2rem] bg-[#fff5f8] p-7 sm:p-10 lg:grid-cols-2">
        <div>
          <h2 id="philosophy-heading" className="font-display text-3xl font-bold text-pink-950">Our ingredient philosophy</h2>
          <p className="mt-4 leading-relaxed text-gray-700">
            We keep formulas short and purposeful. A hydrating serum needs humectants and a
            calming active — not thirty extracts competing for label space. When we use an
            active like vitamin C or niacinamide, we use it at a level research supports, and
            we say so on the product page.
          </p>
          <p className="mt-4 leading-relaxed text-gray-700">
            Curious what each ingredient actually does? Our glossary explains them in plain
            language, with links to the products that contain them.
          </p>
          <Link href="/ingredients"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
            Read the ingredient glossary <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <div>
          <h3 className="font-display text-2xl font-bold text-pink-950">Quality, checked twice</h3>
          <ul className="mt-4 space-y-3 leading-relaxed text-gray-700">
            {[
              "Every batch is checked for texture, scent and stability before it is packed.",
              "Products are sealed, batch-coded and stored away from heat and direct sun.",
              "If anything arrives damaged or not as described, we replace it — no argument, no return shipping at your cost.",
              "Our support team answers product questions personally, Saturday to Thursday.",
            ].map((item) => (
              <li key={item} className="flex gap-2.5">
                <span aria-hidden className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-pink-600" /> {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
