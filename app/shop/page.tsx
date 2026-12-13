import { Suspense } from "react";
import type { Metadata } from "next";
import ShopClient from "./ShopClient";
import { wc } from "@/lib/woocommerce";
import type { WCProduct, WCCategory } from "@/lib/types";
import { SITE_URL } from "@/lib/site";

type Props = {
  searchParams: Promise<{ category?: string; featured?: string }>;
};

const CATEGORY_TITLE: Record<string, string> = {
  men: "Men's Perfumes",
  women: "Women's Perfumes",
  unisex: "Unisex Perfumes",
};

function titleCase(slug: string) {
  return slug
    .split("-")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { category, featured } = await searchParams;

  if (featured === "true") {
    return {
      title: "Best-Selling Perfumes in Pakistan | Mehr",
      description: "Mehr's best-selling perfumes in Pakistan — Majesty, Elia, Kafka and more. Long-lasting 40% parfum, free delivery on orders of Rs. 5,000 or more and cash on delivery nationwide.",
      alternates: { canonical: "/shop?featured=true" },
    };
  }
  if (category) {
    const name = CATEGORY_TITLE[category] || `${titleCase(category)} Perfumes`;
    return {
      title: `${name} in Pakistan — Long-Lasting | Mehr`,
      description: `Shop Mehr's ${name.toLowerCase()} in Pakistan — long-lasting 40% parfum impressions, free delivery on orders of Rs. 5,000 or more, 1–2 days in Karachi and cash on delivery nationwide.`,
      alternates: { canonical: `/shop?category=${encodeURIComponent(category)}` },
    };
  }
  return {
    title: "Shop All Perfumes — Mehr",
    description:
      "Shop the full Mehr fragrance collection — long-lasting 40% parfum concentration perfumes for men, women and unisex, delivered across Pakistan with cash on delivery.",
    alternates: { canonical: "/shop" },
  };
}

// Same lifestyle banners used as the category showcase tiles' default photo
// (see CategoryShowcase.tsx) — reused here so a category's shop-page hero
// and its homepage tile show the same image, not a random product photo.
const CATEGORY_BANNER_TITLES: Record<string, string> = {
  men: "Category-Men",
  women: "Category-Women",
  unisex: "Category-Unisex",
};

function breadcrumbJsonLd(category?: string, featured?: string) {
  const trail = [
    { name: "Home", item: `${SITE_URL}/` },
    { name: "Shop", item: `${SITE_URL}/shop` },
    ...(featured === "true"
      ? [{ name: "Best Sellers", item: `${SITE_URL}/shop?featured=true` }]
      : category
      ? [{ name: CATEGORY_TITLE[category] || titleCase(category), item: `${SITE_URL}/shop?category=${encodeURIComponent(category)}` }]
      : []),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: t.item })),
  };
}

export default async function ShopPage({ searchParams }: Props) {
  const { category, featured } = await searchParams;
  const [productsData, categoriesData, bannerEntries] = await Promise.all([
    wc.getProducts({ per_page: "100", status: "publish" }),
    wc.getCategories().catch(() => []),
    Promise.all(
      Object.entries(CATEGORY_BANNER_TITLES).map(async ([slug, title]) => {
        const media = await wc.getMediaByTitle(title).catch(() => null);
        return [slug, media?.source_url as string | undefined] as const;
      })
    ),
  ]);

  const products: WCProduct[] = Array.isArray(productsData) ? productsData : [];
  const categories: WCCategory[] = Array.isArray(categoriesData)
    ? categoriesData.filter((c: WCCategory) => c.slug !== "uncategorized" && c.count > 0)
    : [];
  const categoryBanners: Record<string, string> = Object.fromEntries(
    bannerEntries.filter((entry): entry is [string, string] => Boolean(entry[1]))
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(category, featured)) }}
      />
      <Suspense fallback={null}>
        <ShopClient initialProducts={products} initialCategories={categories} categoryBanners={categoryBanners} />
      </Suspense>
    </>
  );
}
