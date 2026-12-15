import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/products";
import { fetchProductsServer } from "@/lib/productsServer";

export const metadata: Metadata = {
  title: "Ingredient Glossary",
  description:
    "What niacinamide, ceramides, vitamin C, hyaluronic acid and other Glowify ingredients actually do — in plain language.",
};

const INGREDIENTS: { name: string; does: string; goodFor: string }[] = [
  {
    name: "Niacinamide",
    does: "A form of vitamin B3 that helps skin make more ceramides, calms redness, balances oil and slowly evens out dark spots.",
    goodFor: "Oily, acne-prone and uneven skin; almost everyone, really.",
  },
  {
    name: "Hyaluronic Acid",
    does: "A humectant that pulls water into the skin and holds it there, plumping fine lines caused by dryness.",
    goodFor: "Dehydrated skin of every type, especially under moisturizer.",
  },
  {
    name: "Ceramide NP",
    does: "One of the fats that make up your skin barrier. Replacing it reduces water loss and sensitivity.",
    goodFor: "Dry, sensitive or over-exfoliated skin that stings easily.",
  },
  {
    name: "Vitamin C",
    does: "An antioxidant that slows pigment production, fades dark spots over 6–12 weeks and supports collagen.",
    goodFor: "Dark spots, dullness and uneven tone. Pair with morning SPF.",
  },
  {
    name: "Panthenol",
    does: "Pro-vitamin B5. Soothes irritation, supports healing and adds light hydration without heaviness.",
    goodFor: "Reactive skin, post-sun skin and barrier repair routines.",
  },
  {
    name: "Squalane",
    does: "A skin-identical oil that softens and seals in moisture without a greasy finish or clogging pores.",
    goodFor: "Dry patches and anyone who finds oils too heavy.",
  },
  {
    name: "Centella",
    does: "A traditional calming plant extract (gotu kola) that eases redness and supports recovery after breakouts.",
    goodFor: "Sensitive, redness-prone and blemish-prone skin.",
  },
  {
    name: "Glycerin",
    does: "The quiet workhorse of hydration — draws water into the top layers of skin and keeps them supple.",
    goodFor: "Every skin type; a marker of a well-made hydrating formula.",
  },
  {
    name: "Shea Butter",
    does: "A rich plant butter that nourishes, softens rough patches and slows water escaping from dry skin.",
    goodFor: "Very dry skin, elbows, lips and winter routines.",
  },
  {
    name: "Bakuchiol",
    does: "A plant-derived alternative to retinol that smooths texture and fine lines with far less irritation.",
    goodFor: "Sensitive skin that cannot tolerate retinoids, and night routines.",
  },
  {
    name: "Allantoin",
    does: "A gentle soother that calms irritation and helps skin feel comfortable while it repairs.",
    goodFor: "Sensitive and post-exfoliation skin.",
  },
  {
    name: "Kaolin",
    does: "A mild white clay that absorbs excess oil and lifts grime from pores without the harshness of stronger clays.",
    goodFor: "Oily T-zones, congestion and weekly deep-clean masks.",
  },
];

function productsWith(products: Product[], name: string) {
  return products.filter((p) =>
    p.ingredients.some((i) => i.toLowerCase().includes(name.toLowerCase().replace(" np", ""))),
  );
}

export default async function IngredientsPage() {
  const products = await fetchProductsServer();
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-sm font-bold uppercase tracking-wider text-pink-800">Ingredient glossary</p>
      <h1 className="mt-1 font-display text-4xl font-bold text-pink-950 sm:text-5xl">
        What is actually in the bottle
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-gray-700">
        Plain-language explanations of the ingredients we use most, who they help, and which
        Glowify products contain them. No chemistry degree required.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {INGREDIENTS.map((ing) => {
          const found = productsWith(products, ing.name);
          return (
            <article key={ing.name} className="flex h-full flex-col rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
              <h2 className="font-display text-xl font-bold text-pink-950">{ing.name}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-700">{ing.does}</p>
              <p className="mt-3 text-sm leading-relaxed">
                <span className="font-bold text-pink-900">Good for: </span>
                <span className="text-gray-700">{ing.goodFor}</span>
              </p>
              {found.length > 0 && (
                <p className="mt-4 border-t border-pink-50 pt-3 text-sm">
                  <span className="font-semibold text-gray-600">Found in: </span>
                  {found.map((p, i) => (
                    <span key={p.id}>
                      {i > 0 && ", "}
                      <Link href={`/products/${p.id}`} className="font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700">
                        {p.name}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
              <Link
                href={`/products?q=${encodeURIComponent(ing.name.replace(" NP", ""))}`}
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-pink-700"
              >
                Shop {ing.name} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </article>
          );
        })}
      </div>

      <div className="mt-12 rounded-[2rem] bg-[#fff5f8] p-7 text-center sm:p-10">
        <h2 className="font-display text-3xl font-bold text-pink-950">Not sure what your skin needs?</h2>
        <p className="mx-auto mt-2 max-w-xl leading-relaxed text-gray-700">
          Answer a few questions and we will match ingredients to your skin type and concerns.
        </p>
        <Link href="/quiz"
          className="mt-6 inline-block rounded-full bg-pink-700 px-7 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
          Take the Skin Quiz
        </Link>
      </div>
    </main>
  );
}
