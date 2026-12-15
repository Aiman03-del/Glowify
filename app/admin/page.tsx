"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, Download, LayoutDashboard, Megaphone, Package,
  ShoppingBag, TicketPercent, Trash2,
} from "lucide-react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useProducts } from "@/context/ProductsContext";
import { loadOrders, updateOrderStatus, type Order, type OrderStatus } from "@/lib/orders";
import { formatPrice, site } from "@/lib/site";
import { seedProducts } from "@/lib/seedCatalogue";
import {
  clearOverride, getAnnouncement, getCustomCoupons, getOverrides,
  removeCustomCoupon, saveAnnouncement, saveCustomCoupon, saveOverride,
  type CustomCoupon, type ProductOverride,
} from "@/lib/adminStore";
import {
  fetchOrdersFromDb, fetchShopSettings, saveShopSettings,
  seedProductsToDb, updateOrderStatusInDb, updateProductInDb, type ShopSettings,
} from "@/lib/db";

const STATUSES: OrderStatus[] = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];
const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "products", label: "Products", icon: Package },
  { id: "coupons", label: "Coupons", icon: TicketPercent },
  { id: "announcement", label: "Announcement", icon: Megaphone },
] as const;
type TabId = (typeof TABS)[number]["id"];

const STATUS_STYLES: Record<OrderStatus, string> = {
  Pending: "bg-amber-100 text-amber-900",
  Confirmed: "bg-sky-100 text-sky-900",
  Shipped: "bg-violet-100 text-violet-900",
  Delivered: "bg-emerald-100 text-emerald-900",
  Cancelled: "bg-red-100 text-red-900",
};

export default function AdminPage() {
  const { products } = useProducts();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState<TabId>("overview");
  const [orders, setOrders] = useState<Order[]>([]);
  const [overrides, setOverrides] = useState<Record<number, ProductOverride>>({});
  const [coupons, setCoupons] = useState<CustomCoupon[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [savedNote, setSavedNote] = useState("");

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => { setUser(u); setAuthReady(true); });
  }, []);

  if (!auth && !authReady) setAuthReady(true);

  // Load the real database once signed in: orders placed on any device and
  // shop settings saved earlier. Local data stays as an offline fallback.
  useEffect(() => {
    if (!user) return;
    let live = true;
    fetchOrdersFromDb().then((remote) => {
      if (!live || !remote) return;
      setOrders((local) => {
        const byId = new Map(local.map((o) => [o.id, o]));
        for (const o of remote) byId.set(o.id, o);
        return [...byId.values()].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      });
    });
    fetchShopSettings().then((settings) => {
      if (!live || !settings) return;
      if (settings.overrides) {
        const parsed = Object.fromEntries(
          Object.entries(settings.overrides).map(([k, v]) => [Number(k), v]),
        ) as Record<number, ProductOverride>;
        setOverrides(parsed);
        localStorage.setItem("glowify-product-overrides", JSON.stringify(parsed));
      }
      if (settings.coupons) {
        setCoupons(settings.coupons);
        localStorage.setItem("glowify-custom-coupons", JSON.stringify(settings.coupons));
      }
      if (settings.announcement != null) setAnnouncement(settings.announcement);
    });
    return () => { live = false; };
  }, [user]);


  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  if (user && loadedFor !== user.uid) {
    setLoadedFor(user.uid);
    setOrders(loadOrders());
    setOverrides(getOverrides());
    setCoupons(getCustomCoupons());
    setAnnouncement(getAnnouncement() || "");
  }

  const stats = useMemo(() => {
    const active = orders.filter((o) => o.status !== "Cancelled");
    return {
      totalOrders: orders.length,
      revenue: active.reduce((a, o) => a + o.total, 0),
      pending: orders.filter((o) => o.status === "Pending").length,
      lowStock: products.filter((p) => (overrides[p.id]?.stock ?? p.stock) <= 10),
    };
  }, [orders, overrides, products]);

  if (!authReady) {
    return <main className="mx-auto max-w-7xl px-4 py-20 text-center text-gray-600 sm:px-6">Loading dashboard…</main>;
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-pink-50 font-display text-2xl font-bold text-pink-800">G</span>
        <h1 className="mt-5 font-display text-3xl font-bold text-pink-950">Store dashboard</h1>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-gray-700">
          This area is for the Glowify team. Sign in with your Google account to manage
          orders, products, coupons and the announcement bar.
        </p>
        <Link href="/sign-in"
          className="mt-7 inline-block rounded-full bg-pink-700 px-7 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
          Sign in with Google
        </Link>
      </main>
    );
  }

  const changeStatus = (id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    updateOrderStatus(id, status);
    void updateOrderStatusInDb(id, status);
  };

  const persistSettings = (partial: ShopSettings) => { void saveShopSettings(partial); };

  const exportCsv = () => {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = [
      ["Order ID", "Date", "Customer", "Email", "Phone", "City", "Items", "Subtotal", "Discount", "Delivery", "Total", "Payment", "Status"].join(","),
      ...orders.map((o) =>
        [
          o.id, new Date(o.createdAt).toISOString(), o.customer.name, o.customer.email,
          o.customer.phone, o.customer.city,
          o.items.map((i) => `${i.name} x${i.quantity}`).join("; "),
          o.subtotal, o.discount, o.deliveryCharge, o.total, o.paymentMethod, o.status,
        ].map(esc).join(","),
      ),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `glowify-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const note = (msg: string) => {
    setSavedNote(msg);
    window.setTimeout(() => setSavedNote(""), 3000);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-pink-800">Glowify admin</p>
          <h1 className="mt-1 font-display text-4xl font-bold text-pink-950">Store dashboard</h1>
          <p className="mt-1 text-gray-600">Signed in as {user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
        <button type="button" onClick={exportCsv} disabled={orders.length === 0}
          className="inline-flex items-center gap-2 rounded-full bg-pink-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-pink-800 disabled:cursor-not-allowed disabled:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
          <Download className="h-4 w-4" aria-hidden /> Export orders CSV
        </button>
        </div>
      </div>

      {savedNote && (
        <p role="status" className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-200">
          {savedNote}
        </p>
      )}

      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Dashboard sections">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-pink-700 ${
              tab === t.id ? "bg-pink-700 text-white" : "bg-white text-pink-950 ring-1 ring-pink-200 hover:bg-pink-50"}`}>
            <t.icon className="h-4 w-4" aria-hidden /> {t.label}
            {t.id === "orders" && stats.pending > 0 && (
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${tab === t.id ? "bg-white text-pink-800" : "bg-pink-700 text-white"}`}>
                {stats.pending}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <section aria-label="Store overview" className="mt-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total orders", value: String(stats.totalOrders) },
              { label: "Revenue (excl. cancelled)", value: formatPrice(stats.revenue) },
              { label: "Pending orders", value: String(stats.pending) },
              { label: "Low-stock products", value: String(stats.lowStock.length) },
            ].map((s) => (
              <div key={s.label} className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
                <p className="text-sm font-semibold text-gray-600">{s.label}</p>
                <p className="mt-1 font-display text-3xl font-bold text-pink-950">{s.value}</p>
              </div>
            ))}
          </div>

          {stats.lowStock.length > 0 && (
            <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-6">
              <h2 className="flex items-center gap-2 font-semibold text-amber-950">
                <AlertTriangle className="h-5 w-5 text-amber-700" aria-hidden /> Running low
              </h2>
              <ul className="mt-3 space-y-1.5 text-[15px] text-amber-950">
                {stats.lowStock.map((p) => (
                  <li key={p.id} className="flex justify-between gap-4">
                    <span>{p.name}</span>
                    <span className="font-bold">{overrides[p.id]?.stock ?? p.stock} left</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <h2 className="mt-10 font-display text-2xl font-bold text-pink-950">Latest orders</h2>
          {orders.length === 0 ? (
            <p className="mt-3 rounded-3xl border border-dashed border-pink-200 bg-white p-8 text-center text-gray-600">
              No orders yet. When customers check out, their orders will appear here.
            </p>
          ) : (
            <OrdersTable orders={orders.slice(0, 5)} onStatus={changeStatus} />
          )}
        </section>
      )}

      {tab === "orders" && (
        <section aria-label="All orders" className="mt-8">
          {orders.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-pink-200 bg-white p-8 text-center text-gray-600">
              No orders yet. When customers check out, their orders will appear here.
            </p>
          ) : (
            <OrdersTable orders={orders} onStatus={changeStatus} />
          )}
        </section>
      )}

      {tab === "products" && (
        <section aria-label="Product prices and stock" className="mt-8">
          <p className="max-w-2xl text-gray-700">
            Adjust a price or stock level and press Save. Changes are written to the
            database and shown on the storefront for every visitor.
          </p>
          {products.length === 0 && (
            <div className="mt-4 rounded-2xl border border-pink-200 bg-pink-50 p-4">
              <p className="font-semibold text-pink-950">The database has no products yet.</p>
              <button
                type="button"
                onClick={async () => {
                  const ok = await seedProductsToDb(seedProducts);
                  setSavedNote(ok ? "Catalogue imported. Refresh to see products." : "Import failed. Check you are signed in.");
                }}
                className="mt-3 rounded-full bg-pink-700 px-5 py-2.5 font-bold text-white"
              >
                Import catalogue to database
              </button>
            </div>
          )}
          <div className="mt-5 overflow-x-auto rounded-3xl border border-pink-100 bg-white shadow-sm">
            <table className="w-full min-w-[44rem] text-left text-[15px]">
              <thead>
                <tr className="bg-pink-50 text-pink-950">
                  <th scope="col" className="px-5 py-3.5 font-bold">Product</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Price ($)</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Stock</th>
                  <th scope="col" className="px-5 py-3.5 font-bold"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-50">
                {products.map((p) => (
                  <ProductRow
                    key={`${p.id}-${overrides[p.id]?.price ?? ""}-${overrides[p.id]?.stock ?? ""}`}
                    name={p.name}
                    image={p.images[0]}
                    sku={p.sku}
                    basePrice={p.price}
                    baseStock={p.stock}
                    override={overrides[p.id]}
                    onSave={async (price, stock) => {
                      const ok = await updateProductInDb(p.id, { price, stock });
                      const next = saveOverride(p.id, { price, stock });
                      setOverrides(next);
                      persistSettings({ overrides: next });
                      note(ok ? `${p.name} updated in the database.` : `Could not reach the database — ${p.name} not saved.`);
                    }}
                    onReset={() => {
                      const next = clearOverride(p.id);
                      setOverrides(next);
                      persistSettings({ overrides: next });
                      note(`${p.name} reset to catalogue values.`);
                    }}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "coupons" && (
        <section aria-label="Coupons" className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-pink-950">Active coupons</h2>
            <ul className="mt-4 divide-y divide-pink-50">
              {Object.entries(site.promoCodes).map(([code, promo]) => (
                <li key={code} className="flex items-center justify-between gap-4 py-3">
                  <span>
                    <span className="rounded bg-pink-50 px-2 py-0.5 font-mono font-bold text-pink-900">{code}</span>
                    <span className="ml-2 text-sm text-gray-600">{promo.label}</span>
                  </span>
                  <span className="font-bold text-pink-800">{promo.percent}% off</span>
                </li>
              ))}
              {coupons.map((c) => (
                <li key={c.code} className="flex items-center justify-between gap-4 py-3">
                  <span>
                    <span className="rounded bg-pink-50 px-2 py-0.5 font-mono font-bold text-pink-900">{c.code}</span>
                    <span className="ml-2 text-sm text-gray-600">{c.label}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="font-bold text-pink-800">{c.percent}% off</span>
                    <button type="button" aria-label={`Delete coupon ${c.code}`}
                      onClick={() => { const next = removeCustomCoupon(c.code); setCoupons(next); persistSettings({ coupons: next }); note(`Coupon ${c.code} deleted.`); }}
                      className="rounded-full p-1.5 text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <CouponForm
            onAdd={(coupon) => { const next = saveCustomCoupon(coupon); setCoupons(next); persistSettings({ coupons: next }); note(`Coupon ${coupon.code.toUpperCase()} saved.`); }}
          />
        </section>
      )}

      {tab === "announcement" && (
        <section aria-label="Announcement bar" className="mt-8 max-w-2xl rounded-3xl border border-pink-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-2xl font-bold text-pink-950">Announcement bar</h2>
          <p className="mt-2 leading-relaxed text-gray-700">
            This text appears in the bar at the very top of the store. Leave it empty to use
            the default message.
          </p>
          <form
            className="mt-5"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              saveAnnouncement(announcement);
              persistSettings({ announcement: announcement.trim() });
              note(announcement.trim() ? "Announcement updated — it now shows at the top of the store." : "Announcement reset to the default message.");
            }}
          >
            <label htmlFor="announcement-text" className="mb-1.5 block text-sm font-semibold text-gray-800">
              Announcement text
            </label>
            <input
              id="announcement-text"
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              maxLength={120}
              placeholder={`Free shipping over $${site.freeShippingThreshold} · Use code GLOW10 for 10% off`}
              className="w-full rounded-2xl border-2 border-pink-200 px-4 py-3 text-[15px] text-gray-900 outline-none placeholder:text-gray-500 focus:border-pink-600"
            />
            <div className="mt-4 rounded-xl bg-pink-900 px-4 py-2.5 text-center text-[13px] font-medium text-pink-50" aria-label="Preview">
              {announcement.trim() || `Free shipping over $${site.freeShippingThreshold} · Use code GLOW10 for 10% off`}
            </div>
            <button type="submit"
              className="mt-5 rounded-full bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
              Save announcement
            </button>
          </form>
        </section>
      )}
    </main>
  );
}

function OrdersTable({ orders, onStatus }: { orders: Order[]; onStatus: (id: string, s: OrderStatus) => void }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-3xl border border-pink-100 bg-white shadow-sm">
      <table className="w-full min-w-[52rem] text-left text-[15px]">
        <thead>
          <tr className="bg-pink-50 text-pink-950">
            <th scope="col" className="px-5 py-3.5 font-bold">Order</th>
            <th scope="col" className="px-5 py-3.5 font-bold">Customer</th>
            <th scope="col" className="px-5 py-3.5 font-bold">Items</th>
            <th scope="col" className="px-5 py-3.5 font-bold">Total</th>
            <th scope="col" className="px-5 py-3.5 font-bold">Payment</th>
            <th scope="col" className="px-5 py-3.5 font-bold">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-pink-50">
          {orders.map((o) => (
            <tr key={o.id} className="align-top">
              <td className="px-5 py-4">
                <span className="font-mono font-bold text-pink-950">{o.id}</span>
                <span className="block text-xs text-gray-500">
                  {new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </td>
              <td className="px-5 py-4">
                <span className="font-medium text-gray-900">{o.customer.name}</span>
                <span className="block text-sm text-gray-600">{o.customer.city} · {o.customer.phone}</span>
              </td>
              <td className="px-5 py-4 text-sm text-gray-700">
                {o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
              </td>
              <td className="px-5 py-4 font-bold text-pink-950">{formatPrice(o.total)}</td>
              <td className="px-5 py-4 text-gray-700">{o.paymentMethod}</td>
              <td className="px-5 py-4">
                <label className="sr-only" htmlFor={`status-${o.id}`}>Status for order {o.id}</label>
                <select
                  id={`status-${o.id}`}
                  value={o.status}
                  onChange={(e) => onStatus(o.id, e.target.value as OrderStatus)}
                  className={`cursor-pointer rounded-full border-0 px-3 py-1.5 text-sm font-bold outline-none focus-visible:outline-2 focus-visible:outline-pink-700 ${STATUS_STYLES[o.status]}`}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProductRow({
  name, image, sku, basePrice, baseStock, override, onSave, onReset,
}: {
  name: string; image: string; sku: string; basePrice: number; baseStock: number;
  override?: ProductOverride; onSave: (price: number, stock: number) => void; onReset: () => void;
}) {
  const [price, setPrice] = useState(String(override?.price ?? basePrice));
  const [stock, setStock] = useState(String(override?.stock ?? baseStock));
  const [error, setError] = useState("");

  const save = () => {
    const p = Number(price);
    const s = Number(stock);
    if (!Number.isFinite(p) || p <= 0) { setError("Enter a price above 0."); return; }
    if (!Number.isInteger(s) || s < 0) { setError("Stock must be a whole number, 0 or more."); return; }
    setError("");
    onSave(p, s);
  };

  const inputCls = "w-28 rounded-xl border-2 border-pink-200 px-3 py-2 text-[15px] text-gray-900 outline-none focus:border-pink-600";

  return (
    <tr>
      <td className="px-5 py-3.5">
        <span className="flex items-center gap-3">
          <Image src={image} alt="" width={40} height={48} className="h-12 w-10 rounded-lg border border-pink-100 object-cover" />
          <span>
            <span className="block font-medium text-gray-900">{name}</span>
            <span className="block text-xs text-gray-500">{sku}{override ? " · edited" : ""}</span>
          </span>
        </span>
      </td>
      <td className="px-5 py-3.5">
        <label className="sr-only" htmlFor={`price-${sku}`}>Price for {name}</label>
        <input id={`price-${sku}`} type="number" min="0" step="0.5" value={price}
          onChange={(e) => setPrice(e.target.value)} className={inputCls} />
      </td>
      <td className="px-5 py-3.5">
        <label className="sr-only" htmlFor={`stock-${sku}`}>Stock for {name}</label>
        <input id={`stock-${sku}`} type="number" min="0" step="1" value={stock}
          onChange={(e) => setStock(e.target.value)} className={inputCls} />
        {error && <span role="alert" className="mt-1 block text-xs font-semibold text-red-700">{error}</span>}
      </td>
      <td className="px-5 py-3.5">
        <span className="flex gap-2">
          <button type="button" onClick={save}
            className="rounded-full bg-pink-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
            Save
          </button>
          {override && (
            <button type="button" onClick={onReset}
              className="rounded-full px-4 py-2 text-sm font-semibold text-pink-900 ring-1 ring-pink-200 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700">
              Reset
            </button>
          )}
        </span>
      </td>
    </tr>
  );
}

function CouponForm({ onAdd }: { onAdd: (c: CustomCoupon) => void }) {
  const [code, setCode] = useState("");
  const [percent, setPercent] = useState("");
  const [label, setLabel] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const pct = Number(percent);
    if (!/^[A-Za-z0-9-]{3,20}$/.test(code.trim())) { setError("Code must be 3–20 letters, numbers or dashes."); return; }
    if (!Number.isFinite(pct) || pct < 1 || pct > 90) { setError("Discount must be between 1% and 90%."); return; }
    setError("");
    onAdd({ code: code.trim(), percent: pct, label: label.trim() || `${pct}% off` });
    setCode(""); setPercent(""); setLabel("");
  };

  const inputCls = "w-full rounded-2xl border-2 border-pink-200 px-4 py-3 text-[15px] text-gray-900 outline-none placeholder:text-gray-500 focus:border-pink-600";

  return (
    <form onSubmit={submit} noValidate className="h-fit rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
      <h2 className="font-display text-2xl font-bold text-pink-950">Add a coupon</h2>
      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="coupon-code" className="mb-1.5 block text-sm font-semibold text-gray-800">Code</label>
          <input id="coupon-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="EID25" className={`${inputCls} font-mono uppercase`} />
        </div>
        <div>
          <label htmlFor="coupon-percent" className="mb-1.5 block text-sm font-semibold text-gray-800">Discount (%)</label>
          <input id="coupon-percent" type="number" min="1" max="90" value={percent}
            onChange={(e) => setPercent(e.target.value)} placeholder="25" className={inputCls} />
        </div>
        <div>
          <label htmlFor="coupon-label" className="mb-1.5 block text-sm font-semibold text-gray-800">Description</label>
          <input id="coupon-label" value={label} onChange={(e) => setLabel(e.target.value)}
            placeholder="25% off for Eid" className={inputCls} />
        </div>
        {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
        <button type="submit"
          className="rounded-full bg-pink-700 px-6 py-3 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
          Save coupon
        </button>
      </div>
    </form>
  );
}
