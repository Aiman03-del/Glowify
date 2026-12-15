"use client";

import Link from "next/link";
import { Clock, Facebook, Instagram, Mail, MapPin, MessageCircle, Youtube } from "lucide-react";
import { site } from "@/lib/site";
import { categoriesOf } from "@/lib/products";
import { useProducts } from "@/context/ProductsContext";
import NewsletterForm from "@/components/sections/NewsletterForm";
import { Logo } from "@/components/layout/Navbar";

const HELP = [
  { href: "/faq", label: "FAQ" },
  { href: "/shipping", label: "Shipping & Delivery" },
  { href: "/returns", label: "Returns & Refunds" },
  { href: "/track-order", label: "Track Order" },
  { href: "/contact", label: "Contact Us" },
];
const COMPANY = [
  { href: "/about", label: "About Glowify" },
  { href: "/blog", label: "Blog" },
  { href: "/ingredients", label: "Ingredient Glossary" },
  { href: "/quiz", label: "Skin Quiz" },
  { href: "/products", label: "Shop All" },
];
const PAYMENTS = ["Cash on Delivery", "bKash", "Nagad", "Visa", "Mastercard"];

function Col({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-bold uppercase tracking-wider text-white">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-[15px]">{children}</ul>
    </div>
  );
}
function FLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-pink-100 transition hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-pink-300">
        {children}
      </Link>
    </li>
  );
}

export function Footer() {
  const { products } = useProducts();
  const categories = categoriesOf(products);
  const year = new Date().getFullYear();
  return (
    <footer className="bg-pink-950 text-pink-100">
      {/* Extra bottom padding keeps the floating chat button clear of footer content. */}
      <div className="mx-auto max-w-7xl px-4 pb-28 pt-14 sm:px-6 md:pb-24">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.4fr]">
          <div>
            <Link href="/" aria-label="Glowify home" className="inline-block rounded-md focus-visible:outline-2 focus-visible:outline-pink-300">
              <Logo light />
            </Link>
            <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-pink-200">
              {site.tagline}. Barrier-friendly formulas with proven ingredients, made for real skin in a humid climate.
            </p>
            <div className="mt-5 flex gap-2">
              {[
                { href: site.social.facebook, label: "Glowify on Facebook", icon: Facebook },
                { href: site.social.instagram, label: "Glowify on Instagram", icon: Instagram },
                { href: site.social.youtube, label: "Glowify on YouTube", icon: Youtube },
              ].map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}
                  className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-pink-50 transition hover:bg-pink-700 focus-visible:outline-2 focus-visible:outline-pink-300">
                  <s.icon className="h-5 w-5" aria-hidden />
                </a>
              ))}
            </div>
          </div>

          <Col title="Shop">
            {categories.map((cat) => (
              <FLink key={cat} href={`/products?cat=${encodeURIComponent(cat)}`}>{cat}</FLink>
            ))}
          </Col>

          <Col title="Help">
            {HELP.map((l) => <FLink key={l.href} href={l.href}>{l.label}</FLink>)}
          </Col>

          <Col title="Company">
            {COMPANY.map((l) => <FLink key={l.href} href={l.href}>{l.label}</FLink>)}
          </Col>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Get in touch</h3>
            <ul className="mt-4 space-y-2.5 text-[15px] text-pink-100">
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 h-4.5 w-4.5 shrink-0 text-pink-300" aria-hidden />
                <a href={`mailto:${site.email}`} className="hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-pink-300">{site.email}</a>
              </li>
              <li className="flex gap-2.5">
                <MessageCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-pink-300" aria-hidden />
                <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer"
                  className="hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-pink-300">
                  WhatsApp {site.whatsappDisplay}
                </a>
              </li>
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-pink-300" aria-hidden /> {site.address}
              </li>
              <li className="flex gap-2.5">
                <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-pink-300" aria-hidden /> {site.hours}
              </li>
            </ul>
            <div id="newsletter" className="mt-6 scroll-mt-36">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Glowify Club</h3>
              <p className="mb-3 mt-2 text-sm text-pink-200">Skincare tips and 10% off your first order.</p>
              <NewsletterForm variant="dark" />
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-white/10 pt-6" aria-label="Accepted payment methods">
          <span className="mr-1 text-sm font-semibold text-pink-200">We accept:</span>
          {PAYMENTS.map((p) => (
            <span key={p} className="rounded-md bg-white px-2.5 py-1 text-xs font-bold tracking-wide text-pink-950">{p}</span>
          ))}
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 text-sm text-pink-300 sm:flex-row sm:items-center">
          <p>© {year} Glowify. All rights reserved.</p>
          <p className="flex gap-4">
            <Link href="/privacy" className="hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-pink-300">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-pink-300">Terms of Service</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
