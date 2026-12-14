export type BlogSection = { heading?: string; paragraphs: string[] };

export type BlogArticle = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  accent: string;
  relatedProductIds: number[];
  body: BlogSection[];
};

export const articles: BlogArticle[] = [
  {
    slug: "morning-skincare-routine-that-actually-sticks",
    title: "A morning skincare routine that actually sticks",
    excerpt:
      "Four steps, five minutes. Here is the order that makes cleanser, serum, moisturizer and sunscreen work together instead of fighting each other.",
    category: "Routines",
    readTime: "4 min read",
    date: "2026-11-18",
    accent: "#fce7f3",
    relatedProductIds: [4, 1, 7],
    body: [
      {
        paragraphs: [
          "Most routines fail for a simple reason: they ask too much of a busy morning. You do not need seven layers before breakfast. You need four steps done in the right order, every day, and the discipline to stop there.",
          "Think of your morning routine as protection, not treatment. Overnight your skin has been repairing itself; in the morning your job is to clean off the night, add water back, seal it in, and shield everything from the sun.",
        ],
      },
      {
        heading: "Step 1 — Cleanse gently, or just rinse",
        paragraphs: [
          "If your skin is dry or sensitive, lukewarm water alone is often enough in the morning. Oily and combination skin usually feels better with a mild foam cleanser. What you want to avoid is a squeaky, tight feeling afterwards — that is your skin barrier asking for mercy, and it will answer by producing more oil by midday.",
        ],
      },
      {
        heading: "Step 2 — Serum on slightly damp skin",
        paragraphs: [
          "Hydrating serums work best on skin that is still a little damp from cleansing. Hyaluronic acid and glycerin pull water in; applying them to dry skin gives them far less to work with. Three or four drops pressed in with your palms is plenty — more product does not mean more hydration, it just means a sticky face.",
        ],
      },
      {
        heading: "Step 3 — Moisturizer to seal it in",
        paragraphs: [
          "A moisturizer is a lid. It slows down water escaping from your skin during the day. Dry skin likes a richer cream with ceramides or shea butter; oily skin usually prefers a lighter gel-cream. Use about a pea-sized amount and give it a minute to settle before the next step.",
        ],
      },
      {
        heading: "Step 4 — Sunscreen, the step that does the most",
        paragraphs: [
          "If you only keep one step, keep this one. Sun exposure is behind most dark spots, uneven tone and early fine lines. Use two finger-lengths of SPF 50 for your face and neck, and apply it as the last step — makeup goes on top, never underneath. A formula with no white cast makes this far easier to stick with on deeper skin tones.",
          "That is the whole routine. Cleanse, hydrate, seal, protect. Give it three honest weeks before judging it; skin turns over slowly, and consistency beats intensity every time.",
        ],
      },
    ],
  },
  {
    slug: "niacinamide-explained",
    title: "Niacinamide, explained without the hype",
    excerpt:
      "It is in almost everything now. What does niacinamide actually do, who benefits most, and why more than 5% is rarely better?",
    category: "Ingredients",
    readTime: "5 min read",
    date: "2026-11-04",
    accent: "#fdf2e3",
    relatedProductIds: [1, 5, 9],
    body: [
      {
        paragraphs: [
          "Niacinamide is a form of vitamin B3, and it has earned its place on ingredient lists. Unlike trend ingredients that promise everything and deliver little, niacinamide has decades of research behind it and a genuinely useful range of effects.",
        ],
      },
      {
        heading: "What it does",
        paragraphs: [
          "Niacinamide helps your skin make more ceramides, the fats that hold your skin barrier together. A stronger barrier means less water loss, less sensitivity, and skin that copes better with weather, air conditioning and the occasional over-exfoliation.",
          "It also calms visible redness, helps regulate oil production, and slowly improves the look of dark spots by reducing how much pigment gets transferred to surface skin cells. It will not erase a spot overnight — nothing honest does — but used daily for eight to twelve weeks, most people see a more even tone.",
        ],
      },
      {
        heading: "Who it suits",
        paragraphs: [
          "Almost everyone. Oily and acne-prone skin appreciates the oil regulation; dry and sensitive skin appreciates the barrier support. It layers well with vitamin C, retinol alternatives and most other actives, which is why formulators reach for it so often.",
        ],
      },
      {
        heading: "How much is enough?",
        paragraphs: [
          "Studies show most benefits arrive between 2% and 5%. Higher percentages, like the 10% serums that flooded shelves a few years ago, mostly add irritation risk without adding results. If a product does not list its percentage, that is usually fine — niacinamide works well even in supporting roles.",
          "Start once a day, morning or night. If your skin is happy after two weeks, you can use it twice daily. As with anything new, patch test first if your skin is reactive.",
        ],
      },
    ],
  },
  {
    slug: "sunscreen-no-white-cast-guide",
    title: "Sunscreen without the white cast: a practical guide",
    excerpt:
      "Why some sunscreens leave a grey film, how much you really need to apply, and how to reapply over makeup without ruining it.",
    category: "Sun Care",
    readTime: "4 min read",
    date: "2026-10-21",
    accent: "#fef9c3",
    relatedProductIds: [7, 6],
    body: [
      {
        paragraphs: [
          "The white cast problem is the number one reason people skip sunscreen, and it is a formulation problem, not a you problem. Mineral filters like zinc oxide and titanium dioxide are white powders; unless they are milled very fine and tinted well, they will show on medium and deeper skin.",
          "Modern chemical and hybrid filters are invisible once absorbed, which is why a well-made SPF 50 can disappear completely. If your sunscreen leaves a cast, the answer is a different sunscreen, not less sunscreen.",
        ],
      },
      {
        heading: "How much is enough?",
        paragraphs: [
          "The SPF number on the tube is tested at 2 milligrams per square centimetre of skin. For a face and neck, that works out to roughly two finger-lengths of product — more than most people use. Applying half the amount does not give you half the protection; it gives you far less, often an SPF in the single digits.",
        ],
      },
      {
        heading: "Reapplying without the mess",
        paragraphs: [
          "Sunscreen wears off with sweat, touching your face, and time. If you are outdoors, reapply every two hours. Over makeup, press — do not rub — a small amount between your palms and pat it on, or use a cushion-style applicator. It will not be perfect, but it is far better than nothing.",
          "On ordinary indoor days, a proper morning application plus shade and a hat when you step out covers most people well. Save the strict reapplication schedule for beach days, field work and long rickshaw rides in midday sun.",
        ],
      },
      {
        heading: "One last thing",
        paragraphs: [
          "Sunscreen is the cheapest anti-ageing product you will ever buy, and the only one that prevents dark spots instead of chasing them afterwards. Find one you enjoy wearing. Enjoyment is what turns a good intention into a daily habit.",
        ],
      },
    ],
  },
  {
    slug: "repair-a-damaged-skin-barrier",
    title: "Over-exfoliated? How to repair a damaged skin barrier",
    excerpt:
      "Stinging, flaking, sudden breakouts — the classic signs you have done too much. Here is the two-week reset that brings skin back.",
    category: "Skin Health",
    readTime: "5 min read",
    date: "2026-10-07",
    accent: "#dcfce7",
    relatedProductIds: [6, 2, 12],
    body: [
      {
        paragraphs: [
          "It usually starts with good intentions: a new acid toner, a vitamin C serum, a retinol, maybe a scrub for luck. Two weeks later your moisturizer stings, your cheeks flake, and products that never bothered you suddenly burn. That is a damaged skin barrier — the brick-and-mortar layer of skin cells and fats that keeps water in and irritants out.",
        ],
      },
      {
        heading: "The reset: strip everything back",
        paragraphs: [
          "For the next two weeks, your routine is three things: a gentle cleanser (or water only in the morning), a plain moisturizer, and sunscreen. Pause acids, retinoids, scrubs, clay masks and fragranced products. This feels like doing nothing. It is, in fact, the treatment.",
        ],
      },
      {
        heading: "Ingredients that help rebuild",
        paragraphs: [
          "Ceramides replace the fats your barrier has lost. Panthenol and allantoin calm irritation. Squalane and shea butter reduce water loss while your skin rebuilds. Oat extract is an old, reliable soother for red, reactive skin. Look for a cream that combines a few of these rather than chasing a single hero ingredient.",
        ],
      },
      {
        heading: "What to expect",
        paragraphs: [
          "Stinging usually eases within a few days. Flaking and tightness take one to two weeks. Breakouts caused by the damage itself may appear before they clear — resist the urge to attack them with spot treatments, which restarts the cycle.",
          "When your skin feels calm again, reintroduce actives one at a time, two or three nights a week, and keep at least one rest night between them. Your barrier is not an obstacle to results; it is the foundation every result stands on.",
        ],
      },
    ],
  },
  {
    slug: "vitamin-c-dark-spots-timeline",
    title: "Vitamin C and dark spots: an honest timeline",
    excerpt:
      "Vitamin C can fade dark spots and brighten dull skin — but on what schedule? Week by week, here is what to actually expect.",
    category: "Ingredients",
    readTime: "4 min read",
    date: "2026-09-23",
    accent: "#ffedd5",
    relatedProductIds: [5, 1, 7],
    body: [
      {
        paragraphs: [
          "Dark spots from sun and old breakouts are among the most common skincare complaints in Bangladesh, and vitamin C is one of the few ingredients with real evidence behind it. It slows down the enzyme that produces pigment and helps existing pigment fade as skin renews. The catch is the timeline, which marketing rarely mentions.",
        ],
      },
      {
        heading: "Weeks 1–2: not much, and that is normal",
        paragraphs: [
          "Your skin may look slightly brighter from better hydration, but spots will look the same. Some people feel mild tingling at first. If it burns or leaves redness that lasts, use it every other day until your skin adjusts.",
        ],
      },
      {
        heading: "Weeks 4–8: the first real change",
        paragraphs: [
          "Newer, lighter marks start to soften. Overall tone looks more even in photos, even if the mirror is less convincing. This is where most people quit, right before it starts working. Take a photo in the same light every two weeks — your eyes adapt, photos do not.",
        ],
      },
      {
        heading: "Weeks 8–12: visible fading",
        paragraphs: [
          "Established sun spots are noticeably lighter, though deep melasma may only soften rather than disappear. Results keep improving slowly with continued use, and they reverse if you stop protecting your skin from the sun.",
        ],
      },
      {
        heading: "The non-negotiable partner",
        paragraphs: [
          "Vitamin C without sunscreen is like mopping with the tap running. UV light triggers the pigment you are trying to fade. Morning vitamin C under SPF 50 is the classic pairing for a reason: one works on existing spots, the other stops new ones forming.",
        ],
      },
    ],
  },
  {
    slug: "humid-weather-skincare-bangladesh",
    title: "Skincare for humid weather: lessons from Dhaka summers",
    excerpt:
      "Heat, humidity and city dust change what your skin needs. Lighter layers, smarter cleansing, and why your winter cream is betraying you.",
    category: "Routines",
    readTime: "4 min read",
    date: "2026-09-09",
    accent: "#e0f2fe",
    relatedProductIds: [4, 9, 8, 11],
    body: [
      {
        paragraphs: [
          "Skincare advice written for dry, cold climates does not survive contact with a Dhaka summer. When the air itself is wet, your skin holds onto water easily but also sweats more, produces more visible oil, and collects city dust and pollution in every pore.",
        ],
      },
      {
        heading: "Go lighter, not less",
        paragraphs: [
          "Swap rich creams for gel-creams and light lotions, but do not drop moisturizer entirely — dehydrated skin in air conditioning still loses water, and skipping moisturizer often makes oiliness worse. A hydrating serum under a thin moisturizer gives you water without weight.",
        ],
      },
      {
        heading: "Cleanse like you mean it (once a day)",
        paragraphs: [
          "Evening cleansing matters more in humid, dusty conditions. A gentle foam cleanser removes sunscreen, sweat and grime without stripping. If you wear heavy makeup or water-resistant sunscreen, massage with a cleansing balm or oil first, then follow with the foam. Mornings can stay simple: water or a quick gentle cleanse.",
        ],
      },
      {
        heading: "Masks and toners earn their keep",
        paragraphs: [
          "A clay mask once a week helps with congested pores and midday shine — ten minutes is enough; letting it crack dry pulls water from your skin. A rose water toner after cleansing adds light hydration and makes the next layers absorb more evenly, especially useful before makeup in the heat.",
        ],
      },
      {
        heading: "Do not forget the rest of you",
        paragraphs: [
          "Arms, neck and the tops of feet get as much sun as your face. A light body lotion after showering keeps skin comfortable without the sticky feeling that makes people skip it. In humidity, the best product is simply the one you will actually use every day.",
        ],
      },
    ],
  },
];

export function getArticle(slug: string): BlogArticle | undefined {
  return articles.find((a) => a.slug === slug);
}

export function formatArticleDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
