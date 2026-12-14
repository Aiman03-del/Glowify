export type Product = {
  id: number; slug: string; sku: string; name: string; price: number;
  compareAtPrice?: number; category: string; skinTypes: string[];
  concerns: string[]; tags: string[]; ingredients: string[];
  description: string; benefits: string[]; howToUse: string;
  images: string[]; variants: Record<string, string[]>;
  variantPrices?: Record<string, Record<string, number>>;
  stock: number; rating: number; reviewCount: number;
  badge?: string; isNew?: boolean; createdAt: string;
};

// Catalog data. Structured so a database (e.g. Firestore) can replace this
// list later without changing the pages that read it.
export const products: Product[] = [
  {
    "id": 1,
    "slug": "hydraglow-serum",
    "sku": "GLW-SER-001",
    "name": "HydraGlow Serum",
    "price": 29,
    "category": "Serum",
    "skinTypes": [
      "Dry",
      "Oily",
      "Combination",
      "Sensitive"
    ],
    "concerns": [
      "Dryness",
      "Dullness"
    ],
    "tags": [
      "Cruelty-Free",
      "Fragrance-Free"
    ],
    "ingredients": [
      "Hyaluronic Acid",
      "Niacinamide",
      "Glycerin"
    ],
    "description": "A lightweight hydrating serum that pulls moisture into the skin and leaves a soft, healthy glow without stickiness.",
    "benefits": [
      "Deep hydration for up to 72 hours",
      "Plumps fine lines caused by dryness",
      "Layers well under moisturizer and makeup"
    ],
    "howToUse": "Apply 3-4 drops to clean, slightly damp skin morning and night. Follow with moisturizer.",
    "images": [
      "/assets/products/hydraglow-serum.svg",
      "/assets/products/hydraglow-serum-2.svg",
      "/assets/products/hydraglow-serum-3.svg"
    ],
    "variants": {
      "size": [
        "30ml",
        "50ml",
        "100ml"
      ],
      "scent": [
        "Unscented",
        "Rose",
        "Citrus"
      ]
    },
    "stock": 48,
    "rating": 4.8,
    "reviewCount": 132,
    "createdAt": "2025-01-12",
    "compareAtPrice": 38,
    "variantPrices": {
      "size": {
        "30ml": 29,
        "50ml": 42,
        "100ml": 69
      }
    },
    "badge": "Bestseller"
  },
  {
    "id": 2,
    "slug": "rose-radiance-cream",
    "sku": "GLW-CRM-002",
    "name": "Rose Radiance Cream",
    "price": 35,
    "category": "Moisturizer",
    "skinTypes": [
      "Dry",
      "Combination",
      "Sensitive"
    ],
    "concerns": [
      "Dryness",
      "Dullness"
    ],
    "tags": [
      "Cruelty-Free"
    ],
    "ingredients": [
      "Rose Extract",
      "Squalane",
      "Shea Butter"
    ],
    "description": "A rich daily cream with rose extract and squalane that nourishes dry skin and gives a subtle rosy glow.",
    "benefits": [
      "Softens rough, flaky patches",
      "Supports the skin barrier",
      "Calm rose scent, never overpowering"
    ],
    "howToUse": "Massage a pea-sized amount over face and neck after serum, morning and night.",
    "images": [
      "/assets/products/rose-radiance-cream.svg",
      "/assets/products/rose-radiance-cream-2.svg",
      "/assets/products/rose-radiance-cream-3.svg"
    ],
    "variants": {
      "size": [
        "50ml",
        "100ml"
      ],
      "scent": [
        "Rose",
        "Lavender"
      ]
    },
    "stock": 36,
    "rating": 4.6,
    "reviewCount": 98,
    "createdAt": "2025-02-03",
    "compareAtPrice": 44,
    "variantPrices": {
      "size": {
        "50ml": 35,
        "100ml": 59
      }
    }
  },
  {
    "id": 3,
    "slug": "lush-lips-balm",
    "sku": "GLW-LIP-003",
    "name": "Lush Lips Balm",
    "price": 15,
    "category": "Lip Care",
    "skinTypes": [
      "Dry",
      "Sensitive"
    ],
    "concerns": [
      "Dryness"
    ],
    "tags": [
      "Cruelty-Free",
      "Paraben-Free"
    ],
    "ingredients": [
      "Beeswax",
      "Vitamin E",
      "Coconut Oil"
    ],
    "description": "A cushiony lip balm that moisturizes and protects, keeping lips soft and comfortable all day.",
    "benefits": [
      "Instant relief for chapped lips",
      "Non-sticky, natural finish",
      "Pocket-friendly twist tube"
    ],
    "howToUse": "Apply to lips as needed, and a thicker layer before bed.",
    "images": [
      "/assets/products/lush-lips-balm.svg",
      "/assets/products/lush-lips-balm-2.svg",
      "/assets/products/lush-lips-balm-3.svg"
    ],
    "variants": {
      "flavor": [
        "Mint",
        "Vanilla",
        "Berry"
      ]
    },
    "stock": 120,
    "rating": 4.7,
    "reviewCount": 210,
    "createdAt": "2025-01-20"
  },
  {
    "id": 4,
    "slug": "gentle-foam-cleanser",
    "sku": "GLW-CLN-004",
    "name": "Gentle Foam Cleanser",
    "price": 19,
    "category": "Cleanser",
    "skinTypes": [
      "Oily",
      "Combination",
      "Sensitive"
    ],
    "concerns": [
      "Acne",
      "Pores"
    ],
    "tags": [
      "Fragrance-Free",
      "pH 5.5"
    ],
    "ingredients": [
      "Panthenol",
      "Allantoin",
      "Green Tea"
    ],
    "description": "A soft foam cleanser that removes dirt, sunscreen and excess oil without leaving skin tight or squeaky.",
    "benefits": [
      "Cleans without stripping",
      "Calms redness while washing",
      "Safe for twice-daily use"
    ],
    "howToUse": "Massage onto wet skin for 60 seconds, rinse with lukewarm water.",
    "images": [
      "/assets/products/gentle-foam-cleanser.svg",
      "/assets/products/gentle-foam-cleanser-2.svg",
      "/assets/products/gentle-foam-cleanser-3.svg"
    ],
    "variants": {
      "size": [
        "150ml",
        "250ml"
      ]
    },
    "stock": 64,
    "rating": 4.7,
    "reviewCount": 176,
    "createdAt": "2025-03-08",
    "compareAtPrice": 24,
    "variantPrices": {
      "size": {
        "150ml": 19,
        "250ml": 28
      }
    },
    "badge": "Bestseller"
  },
  {
    "id": 5,
    "slug": "vitamin-c-serum",
    "sku": "GLW-SER-005",
    "name": "Vitamin C Brightening Serum",
    "price": 34,
    "category": "Serum",
    "skinTypes": [
      "Dry",
      "Oily",
      "Combination"
    ],
    "concerns": [
      "Dark Spots",
      "Dullness"
    ],
    "tags": [
      "Cruelty-Free"
    ],
    "ingredients": [
      "Vitamin C",
      "Ferulic Acid",
      "Vitamin E"
    ],
    "description": "A stable vitamin C serum that visibly brightens dull skin and fades the look of dark spots over 4-8 weeks.",
    "benefits": [
      "Brighter, more even tone",
      "Fades post-acne marks",
      "Antioxidant protection for daytime"
    ],
    "howToUse": "Apply 3 drops in the morning before moisturizer and sunscreen. Start 3x a week if sensitive.",
    "images": [
      "/assets/products/vitamin-c-serum.svg",
      "/assets/products/vitamin-c-serum-2.svg",
      "/assets/products/vitamin-c-serum-3.svg"
    ],
    "variants": {
      "size": [
        "30ml",
        "50ml"
      ]
    },
    "stock": 29,
    "rating": 4.5,
    "reviewCount": 87,
    "createdAt": "2025-09-15",
    "compareAtPrice": 42,
    "variantPrices": {
      "size": {
        "30ml": 34,
        "50ml": 49
      }
    },
    "isNew": true
  },
  {
    "id": 6,
    "slug": "ceramide-moisturizer",
    "sku": "GLW-CRM-006",
    "name": "Ceramide Barrier Moisturizer",
    "price": 27,
    "category": "Moisturizer",
    "skinTypes": [
      "Dry",
      "Sensitive",
      "Combination"
    ],
    "concerns": [
      "Dryness",
      "Sensitivity"
    ],
    "tags": [
      "Fragrance-Free",
      "Dermatologist Tested"
    ],
    "ingredients": [
      "Ceramide NP",
      "Cholesterol",
      "Oat Extract"
    ],
    "description": "A barrier-first moisturizer with ceramides and oat that comforts sensitive, over-exfoliated or winter-dry skin.",
    "benefits": [
      "Repairs a weakened barrier",
      "Reduces stinging and tightness",
      "Rich but never greasy"
    ],
    "howToUse": "Apply generously after serum. Layer twice on very dry areas.",
    "images": [
      "/assets/products/ceramide-moisturizer.svg",
      "/assets/products/ceramide-moisturizer-2.svg",
      "/assets/products/ceramide-moisturizer-3.svg"
    ],
    "variants": {
      "size": [
        "50ml",
        "100ml"
      ]
    },
    "stock": 52,
    "rating": 4.9,
    "reviewCount": 154,
    "createdAt": "2025-04-11",
    "variantPrices": {
      "size": {
        "50ml": 27,
        "100ml": 45
      }
    },
    "badge": "Top Rated"
  },
  {
    "id": 7,
    "slug": "sunscreen-spf50",
    "sku": "GLW-SPF-007",
    "name": "Daily Shield Sunscreen SPF 50",
    "price": 22,
    "category": "Sunscreen",
    "skinTypes": [
      "Oily",
      "Combination",
      "Dry",
      "Sensitive"
    ],
    "concerns": [
      "Dark Spots",
      "Dullness"
    ],
    "tags": [
      "No White Cast",
      "PA++++"
    ],
    "ingredients": [
      "Niacinamide",
      "Centella",
      "Hyaluronic Acid"
    ],
    "description": "A gel-cream SPF 50 PA++++ that protects without white cast, pilling or a heavy feeling - made for humid weather.",
    "benefits": [
      "No white cast on any skin tone",
      "Sits well under makeup",
      "Sweat-resistant for daily wear"
    ],
    "howToUse": "Use two finger-lengths as the last morning step. Reapply every 2-3 hours outdoors.",
    "images": [
      "/assets/products/sunscreen-spf50.svg",
      "/assets/products/sunscreen-spf50-2.svg",
      "/assets/products/sunscreen-spf50-3.svg"
    ],
    "variants": {
      "size": [
        "50ml",
        "100ml"
      ]
    },
    "stock": 88,
    "rating": 4.8,
    "reviewCount": 301,
    "createdAt": "2025-05-02",
    "compareAtPrice": 27,
    "variantPrices": {
      "size": {
        "50ml": 22,
        "100ml": 38
      }
    },
    "badge": "Bestseller"
  },
  {
    "id": 8,
    "slug": "clay-mask",
    "sku": "GLW-MSK-008",
    "name": "Pink Clay Mask",
    "price": 24,
    "category": "Mask",
    "skinTypes": [
      "Oily",
      "Combination"
    ],
    "concerns": [
      "Pores",
      "Acne",
      "Dullness"
    ],
    "tags": [
      "Cruelty-Free"
    ],
    "ingredients": [
      "Pink Clay",
      "Kaolin",
      "Rosehip"
    ],
    "description": "A creamy clay mask that draws out excess oil and clears congested pores without cracking or over-drying.",
    "benefits": [
      "Visibly smaller-looking pores",
      "Calmer, less shiny T-zone",
      "Rinses off easily, no harsh scrubbing"
    ],
    "howToUse": "Apply a thin layer 1-2 times a week, leave 10 minutes, rinse before it fully dries.",
    "images": [
      "/assets/products/clay-mask.svg",
      "/assets/products/clay-mask-2.svg",
      "/assets/products/clay-mask-3.svg"
    ],
    "variants": {
      "size": [
        "75ml",
        "150ml"
      ]
    },
    "stock": 41,
    "rating": 4.4,
    "reviewCount": 63,
    "createdAt": "2025-06-19",
    "variantPrices": {
      "size": {
        "75ml": 24,
        "150ml": 39
      }
    }
  },
  {
    "id": 9,
    "slug": "toner",
    "sku": "GLW-TNR-009",
    "name": "Rose Water Toner",
    "price": 17,
    "category": "Toner",
    "skinTypes": [
      "Dry",
      "Sensitive",
      "Combination"
    ],
    "concerns": [
      "Sensitivity",
      "Dryness"
    ],
    "tags": [
      "Alcohol-Free"
    ],
    "ingredients": [
      "Rose Water",
      "Panthenol",
      "Beta-Glucan"
    ],
    "description": "An alcohol-free hydrating toner that preps skin after cleansing and helps everything after it absorb better.",
    "benefits": [
      "Instant hydration boost",
      "Calms post-cleanse redness",
      "Can be layered 2-3 times for dry skin"
    ],
    "howToUse": "Pat into skin with hands right after cleansing, before serum.",
    "images": [
      "/assets/products/toner.svg",
      "/assets/products/toner-2.svg",
      "/assets/products/toner-3.svg"
    ],
    "variants": {
      "size": [
        "150ml",
        "250ml"
      ]
    },
    "stock": 73,
    "rating": 4.6,
    "reviewCount": 92,
    "createdAt": "2025-03-27",
    "variantPrices": {
      "size": {
        "150ml": 17,
        "250ml": 26
      }
    }
  },
  {
    "id": 10,
    "slug": "eye-cream",
    "sku": "GLW-EYE-010",
    "name": "Bright Eyes Cream",
    "price": 26,
    "category": "Eye Care",
    "skinTypes": [
      "Dry",
      "Sensitive",
      "Combination"
    ],
    "concerns": [
      "Dark Spots",
      "Dullness"
    ],
    "tags": [
      "Fragrance-Free"
    ],
    "ingredients": [
      "Caffeine",
      "Peptides",
      "Niacinamide"
    ],
    "description": "A gentle eye cream with caffeine and peptides for puffiness, dark circles and fine lines around the eyes.",
    "benefits": [
      "De-puffs morning eyes",
      "Brightens dark circles over time",
      "Safe for sensitive eye area"
    ],
    "howToUse": "Tap a rice-grain amount around each eye with your ring finger, morning and night.",
    "images": [
      "/assets/products/eye-cream.svg",
      "/assets/products/eye-cream-2.svg",
      "/assets/products/eye-cream-3.svg"
    ],
    "variants": {
      "size": [
        "15ml",
        "30ml"
      ]
    },
    "stock": 33,
    "rating": 4.5,
    "reviewCount": 58,
    "createdAt": "2025-10-01",
    "compareAtPrice": 32,
    "variantPrices": {
      "size": {
        "15ml": 26,
        "30ml": 44
      }
    },
    "isNew": true
  },
  {
    "id": 11,
    "slug": "body-lotion",
    "sku": "GLW-BDY-011",
    "name": "Silk Body Lotion",
    "price": 21,
    "category": "Body Care",
    "skinTypes": [
      "Dry",
      "Sensitive"
    ],
    "concerns": [
      "Dryness"
    ],
    "tags": [
      "Cruelty-Free"
    ],
    "ingredients": [
      "Shea Butter",
      "Urea",
      "Almond Oil"
    ],
    "description": "A fast-absorbing body lotion that keeps arms, legs and elbows soft through dry winter air.",
    "benefits": [
      "48-hour moisture",
      "Absorbs in under a minute",
      "Soft, clean scent"
    ],
    "howToUse": "Apply after shower on slightly damp skin.",
    "images": [
      "/assets/products/body-lotion.svg",
      "/assets/products/body-lotion-2.svg",
      "/assets/products/body-lotion-3.svg"
    ],
    "variants": {
      "size": [
        "250ml",
        "400ml"
      ],
      "scent": [
        "Vanilla",
        "Unscented"
      ]
    },
    "stock": 57,
    "rating": 4.6,
    "reviewCount": 74,
    "createdAt": "2025-07-14",
    "variantPrices": {
      "size": {
        "250ml": 21,
        "400ml": 31
      }
    }
  },
  {
    "id": 12,
    "slug": "night-repair",
    "sku": "GLW-CRM-012",
    "name": "Night Repair Cream",
    "price": 39,
    "category": "Moisturizer",
    "skinTypes": [
      "Dry",
      "Combination"
    ],
    "concerns": [
      "Dullness",
      "Dark Spots"
    ],
    "tags": [
      "Cruelty-Free"
    ],
    "ingredients": [
      "Retinal 0.05%",
      "Squalane",
      "Bakuchiol"
    ],
    "description": "A gentle overnight cream with encapsulated retinal for smoother texture and a more even tone while you sleep.",
    "benefits": [
      "Smoother texture in 4 weeks",
      "Gentler than classic retinol",
      "Wakes skin up soft, not flaky"
    ],
    "howToUse": "Pea-sized amount at night, 2-3 times a week to start. Always use sunscreen in the morning.",
    "images": [
      "/assets/products/night-repair.svg",
      "/assets/products/night-repair-2.svg",
      "/assets/products/night-repair-3.svg"
    ],
    "variants": {
      "size": [
        "30ml",
        "50ml"
      ]
    },
    "stock": 8,
    "rating": 4.7,
    "reviewCount": 46,
    "createdAt": "2025-11-05",
    "compareAtPrice": 48,
    "variantPrices": {
      "size": {
        "30ml": 39,
        "50ml": 55
      }
    },
    "badge": "Low Stock",
    "isNew": true
  }
];

export const categories = Array.from(new Set(products.map((p) => p.category)));
export const concerns = Array.from(new Set(products.flatMap((p) => p.concerns)));
export const skinTypes = Array.from(new Set(products.flatMap((p) => p.skinTypes)));

export function getProductById(id: number): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getProductPrice(product: Product, options?: Record<string, string>): number {
  if (options && product.variantPrices) {
    for (const [key, prices] of Object.entries(product.variantPrices)) {
      const chosen = options[key];
      if (chosen && prices[chosen] != null) return prices[chosen];
    }
  }
  return product.price;
}

export function defaultOptions(product: Product): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, values] of Object.entries(product.variants)) {
    if (values.length) out[key] = values[0];
  }
  return out;
}
