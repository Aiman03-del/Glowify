import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findProduct } from "@/lib/products";
import { fetchProductsServer } from "@/lib/productsServer";
import { site } from "@/lib/site";
import ProductDetail from "@/components/product/ProductDetail";

export const dynamicParams = false;

export async function generateStaticParams() {
  const products = await fetchProductsServer();
  return products.map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = findProduct(await fetchProductsServer(), Number(id));
  if (!product) return { title: "Product not found | Glowify" };
  const title = `${product.name} | Glowify`;
  return {
    title,
    description: product.description,
    alternates: { canonical: `/products/${product.id}` },
    openGraph: {
      title,
      description: product.description,
      type: "website",
      images: [{ url: product.images[0], alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: product.description,
      images: [product.images[0]],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = findProduct(await fetchProductsServer(), Number(id));
  if (!product) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    category: product.category,
    image: product.images.map((src) => `${site.url}${src}`),
    brand: { "@type": "Brand", name: site.name },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      url: `${site.url}/products/${product.id}`,
      priceCurrency: "USD",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetail product={product} />
    </>
  );
}
