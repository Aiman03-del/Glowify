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

// Catalog seed data. The same six products are seeded into Firestore from
// the admin dashboard; this bundled copy keeps the storefront fast and
// working even if the database is briefly unreachable.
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
      "/assets/products/hydraglow-serum.jpg",
      "/assets/products/hydraglow-serum-2.jpg"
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
      "/assets/products/rose-radiance-cream.jpg",
      "/assets/products/rose-radiance-cream-2.jpg"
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
      "/assets/products/lush-lips-balm.jpg",
      "/assets/products/lush-lips-balm-2.jpg"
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
      "/assets/products/gentle-foam-cleanser.jpg",
      "/assets/products/gentle-foam-cleanser-2.jpg"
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
      "/assets/products/daily-shield-sunscreen.jpg",
      "/assets/products/daily-shield-sunscreen-2.jpg"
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
      "/assets/products/rose-water-toner.jpg",
      "/assets/products/rose-water-toner-2.jpg"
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
