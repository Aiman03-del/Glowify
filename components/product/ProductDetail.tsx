"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check, ChevronLeft, ChevronRight, Heart, Minus, Plus, RotateCcw,
  Scale, Share2, ShieldCheck, ShoppingBag, Truck, X, Zap, ZoomIn,
} from "lucide-react";
import {
  defaultOptions, getProductPrice, type Product,
} from "@/lib/products";
import { formatPrice, site } from "@/lib/site";
import Stars from "@/components/ui/Stars";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ReviewsSection from "@/components/product/ReviewsSection";
import RelatedProducts from "@/components/sections/RelatedProducts";
import RecentlyViewed, { recordRecentlyViewed } from "@/components/product/RecentlyViewed";
import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCompare } from "@/context/CompareContext";
import { useOverride, withOverride } from "@/lib/useOverride";

function deliveryWindow() {
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const from = new Date(); from.setDate(from.getDate() + 2);
  const to = new Date(); to.setDate(to.getDate() + 4);
  return `${fmt(from)} – ${fmt(to)}`;
}

export default function ProductDetail({ product: baseProduct }: { product: Product }) {
  const override = useOverride(baseProduct.id);
  const product = withOverride(baseProduct, override);
  const router = useRouter();
  const { addToCart } = useCart();
  const { openCart } = useUI();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();
  const { toggle: toggleCompare, isSelected: compareSelected } = useCompare();

  const [imageIdx, setImageIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [options, setOptions] = useState<Record<string, string>>(() => defaultOptions(product));
  const [qty, setQty] = useState(1);
  const [shared, setShared] = useState(false);
  const touchX = useRef<number | null>(null);
  const buyRef = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(false);

  useEffect(() => { recordRecentlyViewed(product.id); }, [product.id]);

  // Sticky bar appears once the main buy buttons scroll out of view (mobile).
  useEffect(() => {
    const el = buyRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") setImageIdx((i) => (i + 1) % product.images.length);
      if (e.key === "ArrowLeft") setImageIdx((i) => (i - 1 + product.images.length) % product.images.length);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, product.images.length]);

  const price = override.price ?? getProductPrice(baseProduct, options);
  const compareAt = product.compareAtPrice;
  const salePct = compareAt && compareAt > price
    ? Math.round((1 - price / compareAt) * 100) : 0;
  const out = product.stock === 0;
  const low = !out && product.stock <= 10;
  const wished = isWishlisted(product.id);
  const inCompare = compareSelected(product.id);
  const estimate = useMemo(() => deliveryWindow(), []);

  const add = () => addToCart({ product, quantity: qty, options, price });

  async function share() {
    const url = `${window.location.origin}/products/${product.id}`;
    const data = { title: `${product.name} | Glowify`, text: product.description, url };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      throw new Error("no share sheet");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(url);
        setShared(true);
        setTimeout(() => setShared(false), 2500);
      } catch {}
    }
  }

  function onTouchStart(e: React.TouchEvent) {
    touchX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) {
      setImageIdx((i) =>
        dx < 0
          ? (i + 1) % product.images.length
          : (i - 1 + product.images.length) % product.images.length,
      );
    }
    touchX.current = null;
  }

  const stockLine = out ? (
    <span className="text-red-700">Out of stock</span>
  ) : low ? (
    <span className="text-amber-700">Only {product.stock} left — order soon</span>
  ) : (
    <span className="text-emerald-700">In stock, ready to ship</span>
  );

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 md:pb-16">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/products" },
          { label: product.category, href: `/products?cat=${encodeURIComponent(product.category)}` },
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Gallery */}
        <div>
          <div
            className="group relative aspect-[6/7] overflow-hidden rounded-3xl border border-pink-100 bg-pink-50 sm:aspect-square"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <button
              onClick={() => setLightbox(true)}
              aria-label={`Zoom in on ${product.name} photo ${imageIdx + 1}`}
              className="absolute inset-0 h-full w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-pink-700"
            >
              <Image
                src={product.images[imageIdx]}
                alt={`${product.name} — photo ${imageIdx + 1} of ${product.images.length}`}
                fill
                priority
                sizes="(max-width:1024px) 100vw, 50vw"
                className="object-cover transition duration-300 group-hover:scale-105"
              />
            </button>
            <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-1.5">
              {salePct > 0 && (
                <span className="rounded-full bg-pink-700 px-2.5 py-1 text-xs font-semibold text-white">Save {salePct}%</span>
              )}
              {product.badge && (
                <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-pink-800">{product.badge}</span>
              )}
              {product.isNew && (
                <span className="rounded-full bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white">New</span>
              )}
            </div>
            <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-gray-700 shadow-sm">
              <ZoomIn className="h-3.5 w-3.5" aria-hidden /> Tap to zoom
            </span>
            {product.images.length > 1 && (
              <>
                <button
                  aria-label="Previous photo"
                  onClick={() => setImageIdx((i) => (i - 1 + product.images.length) % product.images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/95 p-2.5 text-gray-700 shadow-sm transition hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  aria-label="Next photo"
                  onClick={() => setImageIdx((i) => (i + 1) % product.images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/95 p-2.5 text-gray-700 shadow-sm transition hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
          <div className="mt-3 flex gap-3" role="group" aria-label="Product photos">
            {product.images.map((src, i) => (
              <button
                key={src}
                onClick={() => setImageIdx(i)}
                aria-label={`Show photo ${i + 1} of ${product.name}`}
                aria-pressed={i === imageIdx}
                className={`relative h-20 w-20 overflow-hidden rounded-2xl border-2 bg-pink-50 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700 ${
                  i === imageIdx ? "border-pink-700" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-pink-800">{product.category}</p>
          <h1 className="mt-1.5 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl">{product.name}</h1>
          {product.reviewCount > 0 ? (
            <a
              href="#reviews"
              className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full text-sm text-gray-600 transition hover:text-pink-900 focus-visible:outline-2 focus-visible:outline-pink-700"
              aria-label={`Rated ${product.rating} out of 5 from ${product.reviewCount} reviews — read reviews`}
            >
              <Stars rating={product.rating} size={17} />
              <span className="font-semibold text-gray-900">{product.rating}</span>
              <span className="underline underline-offset-2">{product.reviewCount} reviews</span>
            </a>
          ) : (
            <a href="#reviews" className="mt-3 inline-flex min-h-10 items-center rounded-full text-sm text-gray-500 underline underline-offset-2 transition hover:text-pink-900">
              No reviews yet — be the first
            </a>
          )}

          <p className="mt-3 leading-relaxed text-gray-600">{product.description}</p>

          <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-3xl font-bold text-pink-800">{formatPrice(price)}</span>
            {salePct > 0 && (
              <>
                <span className="text-lg text-gray-500 line-through">{formatPrice(compareAt!)}</span>
                <span className="rounded-full bg-pink-100 px-2.5 py-1 text-xs font-semibold text-pink-900">
                  Save {formatPrice(compareAt! - price)} ({salePct}%)
                </span>
              </>
            )}
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-sm font-medium" role="status">
            <span className={`h-2 w-2 rounded-full ${out ? "bg-red-600" : low ? "bg-amber-500" : "bg-emerald-600"}`} aria-hidden />
            {stockLine}
          </p>

          {Object.entries(product.variants).map(([key, values]) => (
            <div key={key} className="mt-6">
              <p className="text-sm font-semibold capitalize text-gray-900">
                {key}: <span className="font-normal text-gray-600">{options[key]}</span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label={`Choose ${key}`}>
                {values.map((v) => {
                  const vPrice = getProductPrice(product, { ...options, [key]: v });
                  return (
                    <button
                      key={v}
                      aria-pressed={options[key] === v}
                      onClick={() => setOptions((o) => ({ ...o, [key]: v }))}
                      className={`min-h-11 rounded-full border px-4 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700 ${
                        options[key] === v
                          ? "border-pink-700 bg-pink-700 font-semibold text-white"
                          : "border-pink-200 bg-white text-gray-700 hover:border-pink-400 hover:bg-pink-50"
                      }`}
                    >
                      {v}
                      {product.variantPrices?.[key]?.[v] != null && (
                        <span className={options[key] === v ? "text-pink-100" : "text-gray-500"}>
                          {" "}· {formatPrice(vPrice)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div ref={buyRef} className="mt-7">
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-full border border-pink-200 bg-white">
                <button
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  className="p-3 text-gray-700 transition hover:text-pink-800 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-pink-700"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-9 text-center font-semibold" aria-live="polite" aria-label={`Quantity ${qty}`}>{qty}</span>
                <button
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                  disabled={out || qty >= product.stock}
                  className="p-3 text-gray-700 transition hover:text-pink-800 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-pink-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm text-gray-600">
                Total <span className="text-base font-bold text-gray-900">{formatPrice(price * qty)}</span>
              </p>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <button
                disabled={out}
                onClick={() => { add(); openCart(); }}
                className="inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-full bg-pink-700 px-6 py-3.5 font-semibold text-white transition hover:bg-pink-800 disabled:cursor-not-allowed disabled:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
              >
                <ShoppingBag className="h-5 w-5" aria-hidden />
                {out ? "Out of stock" : "Add to Cart"}
              </button>
              <button
                disabled={out}
                onClick={() => { add(); router.push("/checkout"); }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-pink-700 bg-white px-6 py-3.5 font-semibold text-pink-800 transition hover:bg-pink-50 disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
              >
                <Zap className="h-5 w-5" aria-hidden /> Buy Now
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                aria-pressed={wished}
                onClick={() => wished ? removeFromWishlist(product.id) : addToWishlist(product)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-pink-700 ${
                  wished ? "border-pink-700 bg-pink-50 text-pink-900" : "border-pink-200 bg-white text-gray-700 hover:bg-pink-50"
                }`}
              >
                <Heart className={`h-4 w-4 text-pink-700 ${wished ? "fill-pink-700" : ""}`} aria-hidden />
                {wished ? "Saved to favorites" : "Add to favorites"}
              </button>
              <button
                aria-pressed={inCompare}
                onClick={() => toggleCompare(product.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-pink-700 ${
                  inCompare ? "border-pink-700 bg-pink-50 text-pink-900" : "border-pink-200 bg-white text-gray-700 hover:bg-pink-50"
                }`}
              >
                <Scale className="h-4 w-4 text-pink-700" aria-hidden />
                {inCompare ? "In compare list" : "Compare"}
              </button>
              <button
                onClick={share}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-pink-200 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700"
              >
                {shared ? <Check className="h-4 w-4 text-emerald-700" aria-hidden /> : <Share2 className="h-4 w-4 text-pink-700" aria-hidden />}
                {shared ? "Link copied" : "Share"}
              </button>
            </div>
          </div>

          <div className="mt-7 space-y-3 rounded-3xl border border-pink-100 bg-white p-5 text-sm">
            <p className="flex gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-pink-700" aria-hidden />
              <span className="text-gray-700">
                Order today, get it <strong className="text-gray-900">{estimate}</strong>.
                Free shipping on orders over {formatPrice(site.freeShippingThreshold)}.
                {" "}<Link href="/shipping" className="font-medium text-pink-800 underline underline-offset-2">Shipping info</Link>
              </span>
            </p>
            <p className="flex gap-3">
              <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-pink-700" aria-hidden />
              <span className="text-gray-700">
                Changed your mind? Easy returns within 14 days.
                {" "}<Link href="/returns" className="font-medium text-pink-800 underline underline-offset-2">Returns policy</Link>
              </span>
            </p>
            <p className="flex gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-pink-700" aria-hidden />
              <span className="text-gray-700">Cash on delivery and mobile banking accepted at checkout.</span>
            </p>
          </div>

          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="font-medium text-gray-500">SKU</dt>
            <dd className="text-gray-800">{product.sku}</dd>
            <dt className="font-medium text-gray-500">Category</dt>
            <dd>
              <Link href={`/products?cat=${encodeURIComponent(product.category)}`} className="text-pink-800 underline-offset-2 hover:underline">
                {product.category}
              </Link>
            </dd>
            <dt className="font-medium text-gray-500">Skin types</dt>
            <dd className="flex flex-wrap gap-1.5">
              {product.skinTypes.map((s) => (
                <Link key={s} href={`/products?skin=${encodeURIComponent(s)}`} className="rounded-full bg-pink-50 px-2.5 py-1 text-xs font-medium text-pink-900 transition hover:bg-pink-100 focus-visible:outline-2 focus-visible:outline-pink-700">
                  {s}
                </Link>
              ))}
            </dd>
            <dt className="font-medium text-gray-500">Concerns</dt>
            <dd className="flex flex-wrap gap-1.5">
              {product.concerns.map((c) => (
                <Link key={c} href={`/products?concern=${encodeURIComponent(c)}`} className="rounded-full bg-pink-50 px-2.5 py-1 text-xs font-medium text-pink-900 transition hover:bg-pink-100 focus-visible:outline-2 focus-visible:outline-pink-700">
                  {c}
                </Link>
              ))}
            </dd>
            {product.tags.length > 0 && (
              <>
                <dt className="font-medium text-gray-500">Good to know</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {product.tags.map((t) => (
                    <Link key={t} href={`/products?tag=${encodeURIComponent(t)}`} className="rounded-full border border-pink-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 transition hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-pink-700">
                      {t}
                    </Link>
                  ))}
                </dd>
              </>
            )}
          </dl>
        </div>
      </div>

      {/* Benefits / ingredients / how to use */}
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        <section aria-labelledby="benefits-heading" className="rounded-3xl border border-pink-100 bg-white p-6">
          <h2 id="benefits-heading" className="font-semibold text-gray-900">Benefits</h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-gray-700">
            {product.benefits.map((b) => (
              <li key={b} className="flex gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-pink-700" aria-hidden />
                {b}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="ingredients-heading" className="rounded-3xl border border-pink-100 bg-white p-6">
          <h2 id="ingredients-heading" className="font-semibold text-gray-900">Key ingredients</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {product.ingredients.map((ing) => (
              <li key={ing}>
                <Link
                  href={`/products?q=${encodeURIComponent(ing)}`}
                  className="inline-flex min-h-10 items-center rounded-full bg-pink-50 px-3.5 text-sm font-medium text-pink-900 transition hover:bg-pink-100 focus-visible:outline-2 focus-visible:outline-pink-700"
                >
                  {ing}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-gray-600">Tap an ingredient to see other products that use it.</p>
        </section>
        <section aria-labelledby="howto-heading" className="rounded-3xl border border-pink-100 bg-white p-6">
          <h2 id="howto-heading" className="font-semibold text-gray-900">How to use</h2>
          <p className="mt-3 text-sm leading-relaxed text-gray-700">{product.howToUse}</p>
        </section>
      </div>

      <ReviewsSection product={product} />
      <RelatedProducts currentId={product.id} />
      <RecentlyViewed excludeId={product.id} />

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4" role="dialog" aria-modal="true" aria-label={`${product.name} photo viewer`}>
          <button aria-label="Close photo viewer" onClick={() => setLightbox(false)} className="absolute inset-0" />
          <div
            className="relative max-h-full w-full max-w-2xl overflow-hidden rounded-3xl bg-pink-50"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <button
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? "Zoom out" : "Zoom in"}
              aria-pressed={zoomed}
              className="relative block aspect-square w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-pink-700"
            >
              <Image
                src={product.images[imageIdx]}
                alt={`${product.name} — photo ${imageIdx + 1} of ${product.images.length}`}
                fill
                sizes="(max-width:768px) 100vw, 672px"
                className={`object-cover transition duration-300 ${zoomed ? "scale-150" : ""}`}
              />
            </button>
          </div>
          <button
            onClick={() => setLightbox(false)}
            aria-label="Close photo viewer"
            className="absolute right-4 top-4 rounded-full bg-white p-2.5 text-gray-800 shadow transition hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700"
          >
            <X className="h-5 w-5" />
          </button>
          {product.images.length > 1 && (
            <>
              <button
                aria-label="Previous photo"
                onClick={() => { setZoomed(false); setImageIdx((i) => (i - 1 + product.images.length) % product.images.length); }}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white p-2.5 text-gray-800 shadow transition hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                aria-label="Next photo"
                onClick={() => { setZoomed(false); setImageIdx((i) => (i + 1) % product.images.length); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white p-2.5 text-gray-800 shadow transition hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-pink-700"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <p className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white" aria-live="polite">
                {imageIdx + 1} / {product.images.length}
              </p>
            </>
          )}
        </div>
      )}

      {/* Sticky add-to-cart bar (mobile) */}
      <div
        aria-hidden={!showSticky}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-pink-100 bg-white/95 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur transition-transform duration-300 md:hidden ${
          showSticky ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-pink-50">
            <Image src={product.images[0]} alt="" fill sizes="48px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900">{product.name}</p>
            <p className="text-sm font-bold text-pink-800">
              {formatPrice(price)}
              {salePct > 0 && <span className="ml-1.5 font-normal text-gray-500 line-through">{formatPrice(compareAt!)}</span>}
            </p>
          </div>
          <button
            disabled={out}
            tabIndex={showSticky ? 0 : -1}
            onClick={() => { add(); openCart(); }}
            className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-pink-700 px-5 font-semibold text-white transition hover:bg-pink-800 disabled:cursor-not-allowed disabled:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-700"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden />
            {out ? "Out of stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </main>
  );
}
