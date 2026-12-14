export type Review = {
  user: string;
  rating: number;
  comment: string;
  date: string;
  verified?: boolean;
  helpful?: number;
};

const seed: Record<number, Review[]> = {
  1: [
    { user: "Aisha", rating: 5, comment: "Skin feels hydrated and glowing, no stickiness at all.", date: "2025-08-12", verified: true, helpful: 14 },
    { user: "Rafi", rating: 4, comment: "Lightweight, absorbs fast. Wish the bottle was bigger.", date: "2025-07-29", verified: true, helpful: 6 },
    { user: "Nadia", rating: 5, comment: "Perfect for my dry skin, makeup sits so much better now.", date: "2025-06-03", verified: true, helpful: 9 },
  ],
  2: [
    { user: "Imran", rating: 4, comment: "Nice scent, good for daily use.", date: "2025-05-18", verified: true, helpful: 3 },
    { user: "Sara", rating: 4, comment: "Moisturizes well, a little rich for summer but great in winter.", date: "2025-05-20", verified: true, helpful: 5 },
  ],
  3: [
    { user: "Lamia", rating: 5, comment: "Lips stayed soft all day, even in AC.", date: "2025-09-01", verified: true, helpful: 8 },
    { user: "Tanvir", rating: 4, comment: "Berry flavor is great, not too sweet.", date: "2025-09-08", verified: false, helpful: 2 },
  ],
  4: [
    { user: "Farzana", rating: 5, comment: "Finally a cleanser that does not make my face tight.", date: "2025-09-14", verified: true, helpful: 11 },
    { user: "Arif", rating: 4, comment: "Removes sunscreen in one wash.", date: "2025-08-30", verified: true, helpful: 4 },
  ],
  5: [
    { user: "Mitu", rating: 5, comment: "Dark spots on my cheeks faded in about six weeks.", date: "2025-10-19", verified: true, helpful: 12 },
    { user: "Shanto", rating: 4, comment: "Mild tingling first week, then fine. Skin looks brighter.", date: "2025-10-02", verified: true, helpful: 5 },
  ],
  6: [
    { user: "Priya", rating: 5, comment: "Saved my skin after over-exfoliating. No burning at all.", date: "2025-09-25", verified: true, helpful: 18 },
    { user: "Hasan", rating: 5, comment: "Rich but not greasy. Winter essential.", date: "2025-08-17", verified: true, helpful: 7 },
  ],
  7: [
    { user: "Nusrat", rating: 5, comment: "No white cast, no pilling under makeup. Best sunscreen I have tried here.", date: "2025-10-11", verified: true, helpful: 22 },
    { user: "Riyad", rating: 4, comment: "Light gel texture, good for oily skin.", date: "2025-09-05", verified: true, helpful: 6 },
  ],
  8: [
    { user: "Tania", rating: 4, comment: "Pores on my nose look smaller after two weeks.", date: "2025-08-21", verified: true, helpful: 5 },
  ],
  9: [
    { user: "Sharmin", rating: 5, comment: "Layers beautifully, skin drinks it up.", date: "2025-09-09", verified: true, helpful: 4 },
  ],
  10: [
    { user: "Farhana", rating: 4, comment: "Morning puffiness is much better.", date: "2025-11-02", verified: true, helpful: 3 },
  ],
  11: [
    { user: "Sumaiya", rating: 5, comment: "Absorbs fast, legs stay soft all day.", date: "2025-08-28", verified: true, helpful: 6 },
  ],
  12: [
    { user: "Ishrat", rating: 5, comment: "Texture is smoother and no peeling like other retinols.", date: "2025-11-20", verified: true, helpful: 9 },
  ],
};

export const reviewsByProduct = seed;

const KEY = "glowify-user-reviews";

export function getUserReviews(productId: number): Review[] {
  if (typeof window === "undefined") return [];
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || "{}") as Record<string, Review[]>;
    return all[String(productId)] || [];
  } catch {
    return [];
  }
}

export function addUserReview(productId: number, review: Review): void {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || "{}") as Record<string, Review[]>;
    all[String(productId)] = [review, ...(all[String(productId)] || [])];
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {}
}

export function allReviews(productId: number): Review[] {
  return [...getUserReviews(productId), ...(seed[productId] || [])];
}
