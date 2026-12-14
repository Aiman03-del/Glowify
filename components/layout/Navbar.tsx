"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ChevronDown, Heart, Leaf, Menu, Package, Scale, Search,
  Settings, ShoppingBag, User as UserIcon, X,
} from "lucide-react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { site } from "@/lib/site";
import { getAnnouncement } from "@/lib/adminStore";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCompare } from "@/context/CompareContext";
import { useUI } from "@/context/UIContext";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/quiz", label: "Quiz" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];
const SUGGESTIONS = ["Vitamin C", "Sunscreen", "Serum", "Moisturizer", "Cleanser"];
const DEFAULT_ANNOUNCEMENT = `Free shipping over $${site.freeShippingThreshold} · Use code GLOW10 for 10% off`;

function subscribeAnnouncement(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-pink-700 text-white">
        <span className="font-display text-lg font-bold leading-none">G</span>
        <Leaf className="absolute -right-1 -top-1 h-3.5 w-3.5 rotate-45 text-pink-500" aria-hidden />
      </span>
      <span className={`font-display text-2xl font-bold tracking-tight ${light ? "text-white" : "text-pink-900"}`}>
        Glowify
      </span>
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const { itemCount } = useCart();
  const { wishlist } = useWishlist();
  const { selected } = useCompare();
  const { openCart } = useUI();
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const announcement = useSyncExternalStore(
    subscribeAnnouncement,
    () => getAnnouncement() || DEFAULT_ANNOUNCEMENT,
    () => DEFAULT_ANNOUNCEMENT,
  );
  const [prevPath, setPrevPath] = useState(pathname);
  const lastY = useRef(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMobileOpen(false); setMenuOpen(false); setSearchOpen(false); setHidden(false);
  }

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (!mobileOpen && !searchOpen && !menuOpen) {
        if (y > 140 && y > lastY.current + 6) setHidden(true);
        else if (y < lastY.current - 6 || y <= 140) setHidden(false);
      }
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen, searchOpen, menuOpen]);

  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenuOpen(false); setSearchOpen(false); setMobileOpen(false); }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onClick); document.removeEventListener("keydown", onKey); };
  }, []);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false); setMobileOpen(false);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  };

  const handleSignOut = async () => {
    setMenuOpen(false);
    try { if (auth) await signOut(auth); } catch { /* already signed out */ }
    router.push("/");
  };

  const firstName = user?.displayName?.trim().split(" ")[0] || "Account";
  const badge = "absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-pink-700 px-1 text-[11px] font-bold text-white";
  const iconBtn = "relative rounded-full p-2.5 text-pink-900 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-transform duration-300 ease-out ${hidden ? "-translate-y-full" : "translate-y-0"}`}>
      <div className="bg-pink-900 px-4 py-2 text-center text-[13px] font-medium text-pink-50">{announcement}</div>
      <div className="border-b border-pink-100 bg-white/95 shadow-[0_1px_12px_rgba(131,24,67,0.06)] backdrop-blur">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6 md:h-[4.5rem]">
          <button type="button" aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full p-2 text-pink-900 hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700 lg:hidden">
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          <Link href="/" aria-label="Glowify home" className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-pink-700">
            <Logo />
          </Link>
          <ul className="ml-6 hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} aria-current={isActive(pathname, link.href) ? "page" : undefined}
                  className={`rounded-full px-3.5 py-2 text-[15px] font-medium transition focus-visible:outline-2 focus-visible:outline-pink-700 ${
                    isActive(pathname, link.href)
                      ? "bg-pink-50 text-pink-800 underline decoration-pink-500 decoration-2 underline-offset-4"
                      : "text-gray-700 hover:bg-pink-50 hover:text-pink-800"}`}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
            <button type="button" aria-label="Search products" aria-expanded={searchOpen}
              onClick={() => setSearchOpen((v) => !v)} className={iconBtn}>
              <Search className="h-5 w-5" />
            </button>
            <Link href="/favorites" aria-label={`Favorites, ${wishlist.length} saved`} className={iconBtn}>
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && <span className={badge}>{wishlist.length}</span>}
            </Link>
            <button type="button" aria-label={`Open cart, ${itemCount} items`} onClick={openCart} className={iconBtn}>
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && <span className={badge}>{itemCount}</span>}
            </button>
            {user ? (
              <div className="relative ml-1" ref={menuRef}>
                <button type="button" aria-haspopup="menu" aria-expanded={menuOpen}
                  aria-label={`Account menu for ${firstName}`} onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700">
                  {user.photoURL ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.photoURL} alt="" referrerPolicy="no-referrer"
                      className="h-8 w-8 rounded-full object-cover ring-2 ring-pink-200" />
                  ) : (
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-pink-700 text-sm font-bold text-white">
                      {firstName.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden max-w-24 truncate text-sm font-semibold text-pink-900 sm:block">{firstName}</span>
                  <ChevronDown className="h-4 w-4 text-pink-800" aria-hidden />
                </button>
                {menuOpen && (
                  <div role="menu" className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-2xl border border-pink-100 bg-white py-2 shadow-xl">
                    <p className="truncate px-4 pt-1 text-sm font-semibold text-gray-900">{user.displayName || "Glowify member"}</p>
                    <p className="truncate px-4 pb-2 text-xs text-gray-500">{user.email}</p>
                    <div className="border-t border-pink-50 pt-1">
                      {[
                        { href: "/account", label: "Account", icon: UserIcon },
                        { href: "/account", label: "My Orders", icon: Package },
                        { href: "/admin", label: "Admin", icon: Settings },
                      ].map((item) => (
                        <Link key={item.label} role="menuitem" href={item.href}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-900">
                          <item.icon className="h-4 w-4 text-pink-700" aria-hidden /> {item.label}
                        </Link>
                      ))}
                      <button role="menuitem" type="button" onClick={handleSignOut}
                        className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm font-medium text-pink-800 hover:bg-pink-50">
                        <X className="h-4 w-4" aria-hidden /> Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/sign-in"
                className="ml-1 rounded-full bg-pink-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700">
                Sign in
              </Link>
            )}
          </div>
        </nav>

        {searchOpen && (
          <div className="border-t border-pink-100 bg-white px-4 py-4 sm:px-6">
            <form onSubmit={submitSearch} role="search" className="mx-auto max-w-2xl">
              <label htmlFor="site-search" className="sr-only">Search products</label>
              <div className="flex overflow-hidden rounded-full border-2 border-pink-200 focus-within:border-pink-600">
                <input id="site-search" ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search serums, sunscreen, cleansers…"
                  className="w-full px-5 py-3 text-[15px] text-gray-900 outline-none placeholder:text-gray-500" />
                <button type="submit" className="shrink-0 bg-pink-700 px-5 font-semibold text-white transition hover:bg-pink-800 focus-visible:outline-2 focus-visible:outline-pink-900">
                  Search
                </button>
              </div>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-gray-600">
                <span>Popular:</span>
                {SUGGESTIONS.map((s) => (
                  <Link key={s} href={`/products?q=${encodeURIComponent(s)}`} onClick={() => setSearchOpen(false)}
                    className="rounded-full bg-pink-50 px-3 py-1 font-medium text-pink-900 transition hover:bg-pink-100 focus-visible:outline-2 focus-visible:outline-pink-700">
                    {s}
                  </Link>
                ))}
              </p>
            </form>
          </div>
        )}

        {mobileOpen && (
          <div className="max-h-[calc(100dvh-7rem)] overflow-y-auto border-t border-pink-100 bg-white px-4 pb-6 pt-4 lg:hidden">
            <form onSubmit={submitSearch} role="search">
              <label htmlFor="mobile-search" className="sr-only">Search products</label>
              <div className="flex overflow-hidden rounded-full border-2 border-pink-200 focus-within:border-pink-600">
                <input id="mobile-search" value={query} onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products…"
                  className="w-full px-4 py-2.5 text-[15px] text-gray-900 outline-none placeholder:text-gray-500" />
                <button type="submit" aria-label="Search" className="shrink-0 bg-pink-700 px-4 text-white hover:bg-pink-800">
                  <Search className="h-5 w-5" />
                </button>
              </div>
            </form>
            <ul className="mt-4 divide-y divide-pink-50">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} aria-current={isActive(pathname, link.href) ? "page" : undefined}
                    className={`block rounded-lg px-3 py-3 text-base font-medium focus-visible:outline-2 focus-visible:outline-pink-700 ${
                      isActive(pathname, link.href) ? "bg-pink-50 text-pink-900" : "text-gray-800 hover:bg-pink-50"}`}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <Link href="/favorites" className="rounded-2xl bg-pink-50 px-2 py-3 text-sm font-semibold text-pink-900 focus-visible:outline-2 focus-visible:outline-pink-700">
                <Heart className="mx-auto mb-1 h-5 w-5" aria-hidden /> Favorites{wishlist.length ? ` (${wishlist.length})` : ""}
              </Link>
              <Link href="/compare" className="rounded-2xl bg-pink-50 px-2 py-3 text-sm font-semibold text-pink-900 focus-visible:outline-2 focus-visible:outline-pink-700">
                <Scale className="mx-auto mb-1 h-5 w-5" aria-hidden /> Compare{selected.length ? ` (${selected.length})` : ""}
              </Link>
              <Link href={user ? "/account" : "/sign-in"} className="rounded-2xl bg-pink-50 px-2 py-3 text-sm font-semibold text-pink-900 focus-visible:outline-2 focus-visible:outline-pink-700">
                <UserIcon className="mx-auto mb-1 h-5 w-5" aria-hidden /> {user ? "Account" : "Sign in"}
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
