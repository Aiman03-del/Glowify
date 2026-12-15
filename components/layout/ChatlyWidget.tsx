"use client";

import { Chatly } from "chatly-widget";
import { useProducts } from "@/context/ProductsContext";
import { site } from "@/lib/site";

export default function ChatlyWidget() {
  const { products } = useProducts();
  return (
    <Chatly
      config={{
        shopName: site.name,
        tagline: site.tagline,
        whatsapp: site.whatsapp,
        email: site.email,
        address: site.address,
        hours: site.hours,
        currency: site.currency,
        delivery: {
          charge: site.delivery.insideDhaka,
          freeAbove: site.freeShippingThreshold,
          time: "1-2 working days",
          areas: "Inside Dhaka $1.50, outside Dhaka $3, express $5",
        },
        payments: ["Cash on Delivery", "Card", "bKash", "Nagad"],
        products: products.map((p) => ({
          id: p.slug,
          name: p.name,
          price: p.price,
          stock: p.stock,
          sizes: p.variants.size,
          description: p.description,
          tags: [p.category, ...p.concerns, ...p.ingredients],
          image: p.images[0],
        })),
      }}
    />
  );
}
