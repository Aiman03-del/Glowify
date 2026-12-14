import Stars from "@/components/ui/Stars";

const REVIEWS = [
  {
    name: "Farhana R.",
    place: "Dhaka",
    product: "Daily Shield Sunscreen SPF 50",
    rating: 5,
    text: "Finally a sunscreen with genuinely no white cast on my skin. I wear it every day now, even under makeup, and my dark spots have stopped getting darker.",
  },
  {
    name: "Nusrat J.",
    place: "Chattogram",
    product: "HydraGlow Serum",
    rating: 5,
    text: "My skin used to feel tight by noon in the office AC. Two drops of this under moisturizer and it stays comfortable all day. Not sticky at all.",
  },
  {
    name: "Tanvir H.",
    place: "Sylhet",
    product: "Gentle Foam Cleanser",
    rating: 4,
    text: "Cleans off the day's dust and sunscreen without that squeaky, dry feeling. My oily skin actually produces less oil since I switched.",
  },
  {
    name: "Sharmin A.",
    place: "Khulna",
    product: "Ceramide Barrier Moisturizer",
    rating: 5,
    text: "I over-exfoliated and everything stung. This cream calmed my skin down in about ten days. It is now the one product I never run out of.",
  },
  {
    name: "Priya D.",
    place: "Rajshahi",
    product: "Vitamin C Brightening Serum",
    rating: 4,
    text: "Took about six weeks, but the marks from old breakouts are visibly lighter. The honest timeline on their blog is exactly what happened for me.",
  },
  {
    name: "Mitu S.",
    place: "Dhaka",
    product: "Rose Radiance Cream",
    rating: 5,
    text: "Rich but not heavy, and the rose scent is soft, not perfumy. Delivery was quick and cash on delivery made it easy to try the brand first.",
  },
];

export default function Testimonials() {
  return (
    <section aria-labelledby="reviews-heading" className="bg-[#fff5f8]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <p className="text-center text-sm font-bold uppercase tracking-wider text-pink-800">Reviews</p>
        <h2 id="reviews-heading" className="mt-1 text-center font-display text-3xl font-bold text-pink-950 sm:text-4xl">
          What our customers say
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="flex h-full flex-col rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
              <Stars rating={r.rating} size={16} />
              <blockquote className="mt-3 flex-1 leading-relaxed text-gray-800">“{r.text}”</blockquote>
              <figcaption className="mt-5 border-t border-pink-50 pt-4">
                <p className="font-semibold text-pink-950">
                  {r.name} <span className="font-normal text-gray-500">· {r.place}</span>
                </p>
                <p className="text-sm text-gray-600">Verified buyer — {r.product}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
