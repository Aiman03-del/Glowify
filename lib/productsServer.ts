import type { Product } from "@/lib/products";

// Server-side read of the Firestore "products" collection over the REST API,
// so server pages (product detail, sitemap, about, ingredients, blog) render
// the same database catalog as the client storefront. Returns [] when the
// database is empty or unreachable — never bundled sample data.

type FsValue = Record<string, unknown>;

function parseValue(v: FsValue): unknown {
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("arrayValue" in v) {
    const values = (v.arrayValue as { values?: FsValue[] }).values ?? [];
    return values.map(parseValue);
  }
  if ("mapValue" in v) {
    const fields = (v.mapValue as { fields?: Record<string, FsValue> }).fields ?? {};
    return Object.fromEntries(Object.entries(fields).map(([k, val]) => [k, parseValue(val)]));
  }
  return undefined;
}

export async function fetchProductsServer(): Promise<Product[]> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!projectId || !apiKey) return [];
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/products?pageSize=100&key=${apiKey}`;
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      documents?: Array<{ fields?: Record<string, FsValue> }>;
    };
    const rows = (data.documents ?? []).map((d) =>
      Object.fromEntries(
        Object.entries(d.fields ?? {}).map(([k, v]) => [k, parseValue(v)]),
      ),
    ) as Product[];
    return rows.sort((a, b) => a.id - b.id);
  } catch {
    return [];
  }
}
