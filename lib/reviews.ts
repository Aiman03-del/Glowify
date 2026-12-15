export type Review = {
  user: string;
  rating: number;
  comment: string;
  date: string;
  verified?: boolean;
  helpful?: number;
};

// Reviews live in Firestore (the "reviews" collection). Nothing is shown
// that a real customer did not write.
