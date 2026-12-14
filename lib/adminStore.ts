// Local, browser-backed store settings edited from the /admin dashboard.
// These live in localStorage on the shop owner's device until a real
// database is connected; the helpers here are the single access point.

export type ProductOverride = { price?: number; stock?: number };
export type CustomCoupon = { code: string; percent: number; label: string };

const OVERRIDES_KEY = "glowify-product-overrides";
const COUPONS_KEY = "glowify-custom-coupons";
const ANNOUNCEMENT_KEY = "glowify-announcement";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — the dashboard still works for the session.
  }
}

export function getOverrides(): Record<number, ProductOverride> {
  return read<Record<number, ProductOverride>>(OVERRIDES_KEY, {});
}

export function saveOverride(productId: number, override: ProductOverride): Record<number, ProductOverride> {
  const all = { ...getOverrides(), [productId]: { ...getOverrides()[productId], ...override } };
  write(OVERRIDES_KEY, all);
  return all;
}

export function clearOverride(productId: number): Record<number, ProductOverride> {
  const all = { ...getOverrides() };
  delete all[productId];
  write(OVERRIDES_KEY, all);
  return all;
}

export function getCustomCoupons(): CustomCoupon[] {
  return read<CustomCoupon[]>(COUPONS_KEY, []);
}

export function saveCustomCoupon(coupon: CustomCoupon): CustomCoupon[] {
  const normalized = { ...coupon, code: coupon.code.trim().toUpperCase() };
  const all = [...getCustomCoupons().filter((c) => c.code !== normalized.code), normalized];
  write(COUPONS_KEY, all);
  return all;
}

export function removeCustomCoupon(code: string): CustomCoupon[] {
  const all = getCustomCoupons().filter((c) => c.code !== code.toUpperCase());
  write(COUPONS_KEY, all);
  return all;
}

export function getAnnouncement(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ANNOUNCEMENT_KEY);
    if (!raw) return null;
    // Accept both a plain string and a JSON-encoded string.
    try {
      const parsed = JSON.parse(raw);
      return typeof parsed === "string" && parsed.trim() ? parsed : null;
    } catch {
      return raw.trim() ? raw : null;
    }
  } catch {
    return null;
  }
}

export function saveAnnouncement(text: string): void {
  try {
    if (text.trim()) localStorage.setItem(ANNOUNCEMENT_KEY, text.trim());
    else localStorage.removeItem(ANNOUNCEMENT_KEY);
  } catch {
    // ignore
  }
}
