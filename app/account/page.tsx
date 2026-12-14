"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Heart,
  Loader2,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Plus,
  Settings,
  Star,
  Trash2,
} from "lucide-react";

import RequireAuth from "@/components/auth/RequireAuth";
import { signOutUser, useAuthUser } from "@/components/auth/AuthShell";
import { useWishlist } from "@/context/WishlistContext";
import { loadOrders, type Order } from "@/lib/orders";
import { formatPrice } from "@/lib/site";
import { StatusBadge, formatOrderDate } from "@/components/checkout/orderUi";
import {
  loadAddresses,
  saveAddresses,
  type SavedAddress,
} from "@/components/checkout/addresses";
import { cn } from "@/lib/utils";

type Tab = "orders" | "addresses" | "favorites" | "settings";

const TABS: { id: Tab; label: string; icon: typeof Package }[] = [
  { id: "orders", label: "My orders", icon: Package },
  { id: "addresses", label: "Addresses", icon: MapPin },
  { id: "favorites", label: "Favorites", icon: Heart },
  { id: "settings", label: "Settings", icon: Settings },
];

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-base text-gray-900 placeholder:text-gray-400 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-100";

/* ------------------------------------------------------------------ */

function OrdersTab({ email }: { email: string | null }) {
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    // localStorage is read after mount so server and first client render match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrders(loadOrders());
  }, []);

  const { shown, deviceOnly } = useMemo(() => {
    if (!orders) return { shown: [] as Order[], deviceOnly: false };
    if (email) {
      const mine = orders.filter(
        (o) => o.customer.email.trim().toLowerCase() === email.trim().toLowerCase(),
      );
      if (mine.length > 0) return { shown: mine, deviceOnly: false };
    }
    return { shown: orders, deviceOnly: true };
  }, [orders, email]);

  if (orders === null) {
    return (
      <div className="flex justify-center py-10" role="status" aria-label="Loading orders">
        <Loader2 className="h-6 w-6 animate-spin text-pink-700" aria-hidden="true" />
      </div>
    );
  }

  if (shown.length === 0) {
    return (
      <div className="py-10 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pink-50">
          <Package className="h-7 w-7 text-pink-700" aria-hidden="true" />
        </span>
        <p className="mt-3 font-semibold text-gray-900">No orders yet</p>
        <p className="mt-1 text-sm text-gray-500">
          When you place an order, it will show up here.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-block rounded-full bg-pink-700 px-6 py-2.5 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {deviceOnly ? (
        <p className="rounded-xl bg-pink-50 px-4 py-3 text-sm text-pink-900">
          Showing orders placed on this device. Orders you place with your account email will be
          listed here automatically.
        </p>
      ) : null}
      {shown.map((order) => (
        <article key={order.id} className="rounded-2xl border border-gray-100 p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-mono font-semibold text-gray-900">{order.id}</p>
              <p className="text-sm text-gray-500">
                {formatOrderDate(order.createdAt)} · {order.deliveryMethod} · {order.paymentMethod}
              </p>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <ul className="mt-3 space-y-1 text-sm text-gray-600">
            {order.items.map((item, i) => (
              <li key={`${item.productId}-${i}`} className="flex justify-between gap-3">
                <span>
                  {item.name} <span className="text-gray-400">× {item.quantity}</span>
                </span>
                <span className="font-medium text-gray-900">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3">
            <p className="font-semibold text-gray-900">Total {formatPrice(order.total)}</p>
            <div className="flex gap-2">
              <Link
                href={`/track-order?id=${encodeURIComponent(order.id)}`}
                className="rounded-full border border-pink-700 px-4 py-1.5 text-sm font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
              >
                Track
              </Link>
              <Link
                href={`/order-confirmation?id=${encodeURIComponent(order.id)}`}
                className="rounded-full px-4 py-1.5 text-sm font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
              >
                Invoice
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */

type AddressDraft = Omit<SavedAddress, "id">;
const EMPTY_DRAFT: AddressDraft = {
  label: "Home",
  name: "",
  phone: "",
  city: "",
  area: "",
  address: "",
  isDefault: false,
};

function AddressesTab({ defaultName }: { defaultName: string }) {
  const [addresses, setAddresses] = useState<SavedAddress[] | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<AddressDraft>(EMPTY_DRAFT);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage read after mount (hydration-safe)
    setAddresses(loadAddresses());
  }, []);

  function persist(next: SavedAddress[]) {
    setAddresses(next);
    saveAddresses(next);
  }

  function openAdd() {
    setEditingId(null);
    setDraft({ ...EMPTY_DRAFT, name: defaultName });
    setError(null);
    setFormOpen(true);
  }

  function openEdit(address: SavedAddress) {
    setEditingId(address.id);
    setDraft({
      label: address.label,
      name: address.name,
      phone: address.phone,
      city: address.city,
      area: address.area,
      address: address.address,
      isDefault: address.isDefault,
    });
    setError(null);
    setFormOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.name.trim() || !draft.phone.trim() || !draft.city.trim() || !draft.area.trim() || !draft.address.trim()) {
      setError("Please fill in name, phone, city, area, and the full address.");
      return;
    }
    const current = addresses ?? [];
    let next: SavedAddress[];
    if (editingId) {
      next = current.map((a) => (a.id === editingId ? { ...a, ...draft } : a));
    } else {
      next = [
        ...current,
        {
          ...draft,
          id: `addr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          isDefault: current.length === 0 ? true : draft.isDefault,
        },
      ];
    }
    if (draft.isDefault || next.length === 1) {
      const defaultId = editingId ?? next[next.length - 1].id;
      next = next.map((a) => ({ ...a, isDefault: a.id === defaultId }));
    }
    persist(next);
    setFormOpen(false);
    setEditingId(null);
  }

  function handleDelete(id: string) {
    const next = (addresses ?? []).filter((a) => a.id !== id);
    if (next.length > 0 && !next.some((a) => a.isDefault)) next[0] = { ...next[0], isDefault: true };
    persist(next);
  }

  function makeDefault(id: string) {
    persist((addresses ?? []).map((a) => ({ ...a, isDefault: a.id === id })));
  }

  if (addresses === null) {
    return (
      <div className="flex justify-center py-10" role="status" aria-label="Loading addresses">
        <Loader2 className="h-6 w-6 animate-spin text-pink-700" aria-hidden="true" />
      </div>
    );
  }

  const fields: { key: keyof AddressDraft; label: string; placeholder: string; autoComplete: string }[] = [
    { key: "label", label: "Label", placeholder: "Home / Office", autoComplete: "off" },
    { key: "name", label: "Full name", placeholder: "Your name", autoComplete: "name" },
    { key: "phone", label: "Mobile number", placeholder: "01712-345678", autoComplete: "tel" },
    { key: "city", label: "City", placeholder: "Dhaka", autoComplete: "address-level2" },
    { key: "area", label: "Area / thana", placeholder: "Mirpur", autoComplete: "address-level3" },
  ];

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">
        Saved addresses live on this device and can be picked at checkout.
      </p>

      {addresses.length === 0 && !formOpen ? (
        <div className="py-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pink-50">
            <MapPin className="h-7 w-7 text-pink-700" aria-hidden="true" />
          </span>
          <p className="mt-3 font-semibold text-gray-900">No saved addresses yet</p>
          <p className="mt-1 text-sm text-gray-500">Add one to check out faster next time.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {addresses.map((address) => (
            <li key={address.id} className="rounded-2xl border border-gray-100 p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="flex items-center gap-2 font-semibold text-gray-900">
                  {address.label}
                  {address.isDefault ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-pink-100 px-2 py-0.5 text-xs font-semibold text-pink-800">
                      <Star className="h-3 w-3" aria-hidden="true" /> Default
                    </span>
                  ) : null}
                </p>
                <div className="flex gap-1">
                  {!address.isDefault ? (
                    <button
                      type="button"
                      onClick={() => makeDefault(address.id)}
                      className="rounded-full px-3 py-1.5 text-sm font-medium text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
                    >
                      Make default
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => openEdit(address)}
                    aria-label={`Edit ${address.label} address`}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-pink-50 hover:text-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(address.id)}
                    aria-label={`Delete ${address.label} address`}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                  </button>
                </div>
              </div>
              <p className="mt-1.5 text-sm text-gray-600">
                {address.name} · {address.phone}
                <br />
                {address.address}, {address.area}, {address.city}
              </p>
            </li>
          ))}
        </ul>
      )}

      {formOpen ? (
        <form onSubmit={handleSave} noValidate className="rounded-2xl border border-pink-100 bg-pink-50/40 p-5">
          <h3 className="font-semibold text-gray-900">
            {editingId ? "Edit address" : "Add a new address"}
          </h3>
          {error ? (
            <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {error}
            </p>
          ) : null}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.key}>
                <label htmlFor={`address-${field.key}`} className="text-sm font-medium text-gray-800">
                  {field.label}
                </label>
                <input
                  id={`address-${field.key}`}
                  type={field.key === "phone" ? "tel" : "text"}
                  autoComplete={field.autoComplete}
                  value={String(draft[field.key] ?? "")}
                  onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  className={`${inputClass} mt-1.5`}
                />
              </div>
            ))}
            <div className="sm:col-span-2">
              <label htmlFor="address-full" className="text-sm font-medium text-gray-800">
                Full address
              </label>
              <textarea
                id="address-full"
                autoComplete="street-address"
                rows={2}
                value={draft.address}
                onChange={(e) => setDraft((prev) => ({ ...prev, address: e.target.value }))}
                placeholder="House, road, block, landmark…"
                className={`${inputClass} mt-1.5`}
              />
            </div>
          </div>
          <label htmlFor="address-default" className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm text-gray-700">
            <input
              id="address-default"
              type="checkbox"
              checked={!!draft.isDefault}
              onChange={(e) => setDraft((prev) => ({ ...prev, isDefault: e.target.checked }))}
              className="h-4 w-4 accent-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
            />
            Use as my default address
          </label>
          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              className="rounded-full bg-pink-700 px-6 py-2.5 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2"
            >
              {editingId ? "Save changes" : "Save address"}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingId(null);
              }}
              className="rounded-full px-5 py-2.5 font-medium text-gray-600 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-full border border-pink-700 px-5 py-2.5 font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add address
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function FavoritesTab() {
  const { wishlist } = useWishlist();

  if (wishlist.length === 0) {
    return (
      <div className="py-10 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pink-50">
          <Heart className="h-7 w-7 text-pink-700" aria-hidden="true" />
        </span>
        <p className="mt-3 font-semibold text-gray-900">No favorites yet</p>
        <p className="mt-1 text-sm text-gray-500">
          Tap the heart on any product to save it here.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-block rounded-full bg-pink-700 px-6 py-2.5 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-gray-500">
        {wishlist.length} {wishlist.length === 1 ? "favorite" : "favorites"} saved.
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {wishlist.map((product) => (
          <li key={product.id}>
            <Link
              href={`/products/${product.id}`}
              className="flex items-center gap-3 rounded-2xl border border-gray-100 p-3 transition hover:border-pink-200 hover:bg-pink-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
            >
              <Image
                src={product.images?.[0] || product.image || "/assets/products/hydraglow-serum.jpg"}
                alt=""
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 rounded-xl border border-pink-50 object-cover"
              />
              <span className="min-w-0">
                <span className="block truncate font-medium text-gray-900">{product.name}</span>
                <span className="block text-sm text-pink-700">{formatPrice(product.price)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/favorites"
        className="mt-5 inline-block rounded-full border border-pink-700 px-5 py-2.5 font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
      >
        View all favorites
      </Link>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function AccountContent() {
  const user = useAuthUser();
  const { wishlist } = useWishlist();
  const [tab, setTab] = useState<Tab>("orders");
  const [signingOut, setSigningOut] = useState(false);

  if (!user) return null; // RequireAuth shows the sign-in prompt instead.

  return (
    <main className="bg-pink-50/40 py-10 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {user.photoURL ? (
              // Google profile photos are not in next.config remotePatterns.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.photoURL}
                alt=""
                width={64}
                height={64}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-full border-2 border-white object-cover shadow"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-16 w-16 items-center justify-center rounded-full bg-pink-700 text-2xl font-semibold text-white"
              >
                {(user.displayName || user.email || "G").charAt(0).toUpperCase()}
              </span>
            )}
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl">
                {user.displayName ? `Hello, ${user.displayName.split(" ")[0]}` : "My account"}
              </h1>
              {user.email ? <p className="text-sm text-gray-500">{user.email}</p> : null}
            </div>
          </div>
          <button
            type="button"
            disabled={signingOut}
            onClick={async () => {
              setSigningOut(true);
              try {
                await signOutUser();
              } finally {
                setSigningOut(false);
              }
            }}
            className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-5 py-2.5 font-medium text-gray-700 transition hover:border-pink-300 hover:text-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>

        <div className="mt-8 rounded-3xl border border-pink-100 bg-white shadow-sm">
          <div role="tablist" aria-label="Account sections" className="flex overflow-x-auto border-b border-gray-100">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                role="tab"
                id={`account-tab-${id}`}
                aria-selected={tab === id}
                aria-controls={`account-panel-${id}`}
                onClick={() => setTab(id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 border-b-2 px-5 py-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pink-600",
                  tab === id
                    ? "border-pink-700 text-pink-700"
                    : "border-transparent text-gray-500 hover:text-gray-800",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
                {id === "favorites" && wishlist.length > 0 ? (
                  <span className="rounded-full bg-pink-100 px-2 py-0.5 text-xs font-bold text-pink-800">
                    {wishlist.length}
                  </span>
                ) : null}
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            id={`account-panel-${tab}`}
            aria-labelledby={`account-tab-${tab}`}
            className="p-6"
          >
            {tab === "orders" ? <OrdersTab email={user.email} /> : null}
            {tab === "addresses" ? <AddressesTab defaultName={user.displayName ?? ""} /> : null}
            {tab === "favorites" ? <FavoritesTab /> : null}
            {tab === "settings" ? (
              <div className="space-y-6">
                <div>
                  <h2 className="font-semibold text-gray-900">Profile</h2>
                  <dl className="mt-3 space-y-3 text-sm">
                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3">
                      <dt className="text-gray-500">Display name</dt>
                      <dd className="font-medium text-gray-900">{user.displayName || "—"}</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3">
                      <dt className="text-gray-500">Email</dt>
                      <dd className="font-medium text-gray-900">{user.email || "—"}</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 border-b border-gray-100 pb-3">
                      <dt className="text-gray-500">Sign-in method</dt>
                      <dd className="font-medium text-gray-900">Google</dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-sm text-gray-500">
                    Your name, email, and photo come from your Google account. To change them,
                    update your Google profile and sign in again.
                  </p>
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">Quick links</h2>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <Link
                      href="/track-order"
                      className="rounded-full border border-pink-700 px-5 py-2.5 text-sm font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
                    >
                      Track an order
                    </Link>
                    <Link
                      href="/favorites"
                      className="rounded-full border border-pink-700 px-5 py-2.5 text-sm font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
                    >
                      My favorites
                    </Link>
                    <Link
                      href="/products"
                      className="rounded-full border border-pink-700 px-5 py-2.5 text-sm font-semibold text-pink-700 transition hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600"
                    >
                      Continue shopping
                    </Link>
                  </div>
                </div>
                <div className="border-t border-gray-100 pt-5">
                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={async () => {
                      setSigningOut(true);
                      try {
                        await signOutUser();
                      } finally {
                        setSigningOut(false);
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-pink-700 px-6 py-2.5 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2 disabled:opacity-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    {signingOut ? "Signing out…" : "Sign out"}
                  </button>
                  <p className="mt-2 text-sm text-gray-500">
                    You can keep shopping and checking out as a guest after signing out.
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function AccountPage() {
  return (
    <RequireAuth
      title="Sign in to your account"
      message="Your orders, addresses, and favorites live here. Sign in with Google to see them — checkout and favorites also work as a guest."
    >
      <AccountContent />
    </RequireAuth>
  );
}
