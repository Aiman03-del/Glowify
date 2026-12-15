"use client";

import dynamic from "next/dynamic";

const NewsletterModal = dynamic(() => import("@/components/sections/NewsletterModal"), { ssr: false });
const CompareBar = dynamic(() => import("@/components/layout/CompareBar"), { ssr: false });
const CartDrawer = dynamic(() => import("@/components/layout/CartDrawer"), { ssr: false });

export default function ClientInjections() {
  return (
    <>
      <CartDrawer />
      <NewsletterModal />
      <CompareBar />
    </>
  );
}
