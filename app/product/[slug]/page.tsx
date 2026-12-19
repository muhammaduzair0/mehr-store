import { ProductView } from "@/components/MetaPixel";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { Metadata } from "next";
import ProductClient from "../ProductClient";
import ProductDetails from "@/components/ProductDetails";
import { wc } from "@/lib/woocommerce";
import type { WCProduct, WCVariation } from "@/lib/types";
import { buildProductMetadata, buildProductJsonLd, buildProductBreadcrumbJsonLd, publicReview } from "@/lib/product-seo";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ size?: string }>;
};

const getProductBySlug = cache(async (slug: string): Promise<WCProduct | null> => {
  const product = await wc.getProductBySlug(slug);
  return product?.id ? product : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product — Mehr" };
  return buildProductMetadata(product);
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { size } = await searchParams;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  // "You may also like" prefers the store owner's manually curated upsells
  // over WooCommerce's automatic same-category related_ids — an upsell list
  // set in WooCommerce would otherwise have zero effect on the frontend.
  const recommendedIds = product.upsell_ids?.length ? product.upsell_ids : product.related_ids;

  const [relatedResults, reviewsData, variationsData] = await Promise.all([
    recommendedIds?.length
      ? Promise.all(
          recommendedIds.slice(0, 4).map((rid: number) => wc.getProduct(rid).catch(() => null))
        )
      : Promise.resolve([]),
    wc
      .getProductReviews({ product: String(product.id), status: "approved", per_page: "50", orderby: "date", order: "desc" })
      .catch(() => []),
    product.type === "variable" && product.variations?.length
      ? wc.getProductVariations(product.id).catch(() => [])
      : Promise.resolve([]),
  ]);

  const related = (relatedResults as (WCProduct | null)[]).filter(Boolean) as WCProduct[];
  const reviews = (Array.isArray(reviewsData) ? reviewsData : []).map(publicReview);
  const variations: WCVariation[] = Array.isArray(variationsData) ? variationsData : [];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildProductJsonLd(product, variations)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildProductBreadcrumbJsonLd(product)) }}
      />
      <ProductView id={product.id} />
      <ProductClient
        product={product}
        related={related}
        initialReviews={reviews}
        initialVariations={variations}
        initialSize={size ?? null}
        details={<ProductDetails product={product} variations={variations} />}
      />
    </>
  );
}
