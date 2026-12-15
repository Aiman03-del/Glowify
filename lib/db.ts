"use client";

// Firestore data layer — the database is the only source of truth for
// products, orders, reviews, messages, signups and shop settings. Helpers
// fail soft with null/false so pages can show an honest empty state instead
// of sample data.

import {
  addDoc, collection, doc, getDoc, getDocs, limit, orderBy, query,
  serverTimestamp, setDoc, updateDoc, where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Order } from "@/lib/orders";
import type { Product } from "@/lib/products";
import type { Review } from "@/lib/reviews";
import type { CustomCoupon, ProductOverride } from "@/lib/adminStore";

export type ShopSettings = {
  announcement?: string;
  coupons?: CustomCoupon[];
  overrides?: Record<string, ProductOverride>;
};

// Firestore writes can hang for minutes when the database is not enabled
// or rules deny access; never let checkout wait on it.
function withTimeout<T>(promise: Promise<T>, ms = 6000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("database timeout")), ms),
    ),
  ]);
}

function clean<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function saveOrderToDb(order: Order): Promise<boolean> {
  if (!db) return false;
  try {
    await withTimeout(setDoc(doc(db, "orders", order.id), {
      ...clean(order),
      createdAtServer: serverTimestamp(),
    }));
    return true;
  } catch {
    return false;
  }
}

export async function fetchOrderFromDb(id: string): Promise<Order | null> {
  if (!db || !id.trim()) return null;
  try {
    const snap = await withTimeout(getDoc(doc(db, "orders", id.trim().toUpperCase())));
    return snap.exists() ? (snap.data() as Order) : null;
  } catch {
    return null;
  }
}

export async function fetchOrdersFromDb(): Promise<Order[] | null> {
  if (!db) return null;
  try {
    const snap = await withTimeout(getDocs(
      query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(200)),
    ));
    return snap.docs.map((d) => d.data() as Order);
  } catch {
    return null;
  }
}

export async function updateOrderStatusInDb(id: string, status: string): Promise<boolean> {
  if (!db) return false;
  try {
    await withTimeout(updateDoc(doc(db, "orders", id), { status }));
    return true;
  } catch {
    return false;
  }
}

export async function fetchReviewsFromDb(productId: number): Promise<Review[] | null> {
  if (!db) return null;
  try {
    const snap = await withTimeout(getDocs(
      query(collection(db, "reviews"), where("productId", "==", productId), limit(100)),
    ));
    const rows = snap.docs.map((d) => d.data() as Review & { productId: number });
    return rows.sort((a, b) => (a.date < b.date ? 1 : -1));
  } catch {
    return null;
  }
}

export async function fetchAllReviewsFromDb(): Promise<(Review & { productId: number })[] | null> {
  if (!db) return null;
  try {
    const snap = await withTimeout(getDocs(query(collection(db, "reviews"), limit(50))));
    const rows = snap.docs.map((d) => d.data() as Review & { productId: number });
    return rows.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  } catch {
    return null;
  }
}

export async function saveReviewToDb(productId: number, review: Review): Promise<boolean> {
  if (!db) return false;
  try {
    await withTimeout(addDoc(collection(db, "reviews"), {
      ...clean(review),
      productId,
      createdAtServer: serverTimestamp(),
    }));
    return true;
  } catch {
    return false;
  }
}

export async function saveContactMessageToDb(message: {
  name: string; email: string; subject?: string; message: string;
}): Promise<boolean> {
  if (!db) return false;
  try {
    await withTimeout(addDoc(collection(db, "contactMessages"), {
      ...clean(message),
      createdAt: new Date().toISOString(),
      createdAtServer: serverTimestamp(),
    }));
    return true;
  } catch {
    return false;
  }
}

export async function saveNewsletterSignupToDb(email: string): Promise<boolean> {
  if (!db) return false;
  try {
    await withTimeout(addDoc(collection(db, "newsletterSignups"), {
      email: email.trim().toLowerCase(),
      createdAt: new Date().toISOString(),
      createdAtServer: serverTimestamp(),
    }));
    return true;
  } catch {
    return false;
  }
}

export async function fetchShopSettings(): Promise<ShopSettings | null> {
  if (!db) return null;
  try {
    const snap = await withTimeout(getDoc(doc(db, "settings", "shop")));
    return snap.exists() ? (snap.data() as ShopSettings) : null;
  } catch {
    return null;
  }
}

export async function saveShopSettings(settings: ShopSettings): Promise<boolean> {
  if (!db) return false;
  try {
    await withTimeout(setDoc(doc(db, "settings", "shop"), clean(settings), { merge: true }));
    return true;
  } catch {
    return false;
  }
}

export async function fetchProductsFromDb(): Promise<Product[] | null> {
  if (!db) return null;
  try {
    const snap = await withTimeout(getDocs(query(collection(db, "products"), limit(100))));
    return snap.docs
      .map((d) => d.data() as Product)
      .sort((a, b) => a.id - b.id);
  } catch {
    return null;
  }
}

/** Admin action: update one product document in Firestore. */
export async function updateProductInDb(
  id: number,
  fields: Partial<Product>,
): Promise<boolean> {
  if (!db) return false;
  try {
    await withTimeout(updateDoc(doc(db, "products", String(id)), clean(fields)));
    return true;
  } catch {
    return false;
  }
}

/** Admin one-time import: write the catalogue into Firestore. */
export async function seedProductsToDb(items: Product[]): Promise<boolean> {
  if (!db) return false;
  try {
    for (const item of items) {
      await withTimeout(setDoc(doc(db, "products", String(item.id)), clean(item)));
    }
    return true;
  } catch {
    return false;
  }
}
