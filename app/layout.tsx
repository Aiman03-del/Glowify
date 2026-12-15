import type { Metadata, Viewport } from "next";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { UIProvider } from "@/context/UIContext";
import { CompareProvider } from "@/context/CompareContext";
import PageTransition from "@/components/layout/PageTransition";
import Footer from "@/components/layout/Footer";
import ClientInjections from "@/components/layout/ClientInjections";
import DbSync from "@/components/layout/DbSync";
import ChatlyWidget from "@/components/layout/ChatlyWidget";
import { ProductsProvider } from "@/context/ProductsContext";
import Navbar from "@/components/layout/Navbar";
import { Toaster } from "@/components/ui/sonner";
import { site } from "@/lib/site";
import "./globals.css";
import { ReactNode } from "react";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Glowify — Gentle Skincare for a Natural Glow",
    template: "%s · Glowify",
  },
  description:
    "Shop gentle, effective skincare: hydrating serums, barrier creams, SPF 50 with no white cast, cleansers and more. Cash on delivery, bKash and Nagad accepted.",
  keywords: ["skincare", "serum", "sunscreen", "moisturizer", "Glowify", "Bangladesh skincare"],
  authors: [{ name: "Glowify" }],
  openGraph: {
    type: "website",
    siteName: "Glowify",
    title: "Glowify — Gentle Skincare for a Natural Glow",
    description: "Hydrating serums, barrier creams and no-white-cast SPF. Free shipping over $50.",
    url: site.url,
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "Glowify skincare" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Glowify — Gentle Skincare for a Natural Glow",
    description: "Hydrating serums, barrier creams and no-white-cast SPF. Free shipping over $50.",
    images: ["/og-image.svg"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#be185d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  return (
    <html lang="en">
      <body suppressHydrationWarning className="min-h-screen bg-[#fffafb] font-sans text-gray-800 antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-pink-700 focus:px-4 focus:py-2 focus:text-white">
          Skip to content
        </a>
        <ProductsProvider>
        <UIProvider>
          <CartProvider>
            <WishlistProvider>
              <CompareProvider>
                <Navbar />
                <div aria-hidden className="h-[7.5rem] md:h-32" />
                <Toaster position="bottom-left" richColors closeButton />
                <ClientInjections />
                <DbSync />
                <ChatlyWidget />
                <div id="main">
                  <PageTransition>{children}</PageTransition>
                </div>
                <Footer />
              </CompareProvider>
            </WishlistProvider>
          </CartProvider>
        </UIProvider>
        </ProductsProvider>
        {gaId ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}');` }} />
          </>
        ) : null}
      </body>
    </html>
  );
}
