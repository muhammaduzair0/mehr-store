import type { Metadata } from "next";
import type { WCProduct, WCVariation } from "@/lib/types";
import { sizeOf, sizeSlug } from "@/lib/variant";
import { SITE_URL } from "@/lib/site";
import { decodeEntities } from "@/lib/wordpress";
import { deliveryCost } from "@/lib/data";
import { inspiredBy, displayName } from "@/lib/inspired";
import { currentPrice } from "@/lib/price";

// WooCommerce descriptions are HTML with encoded entities ("&#8211;") — strip
// tags AND decode, or Next re-escapes the literal entity text and Google shows
// "gourmand &#8211; daring" in the search snippet.
function plainText(html: string): string {
  return decodeEntities(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

// Cut at a word boundary so snippets don't end mid-word.
function truncate(text: string, max = 158): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:–—-]+$/, "") + "…";
}

export function buildProductMetadata(product: WCProduct): Metadata {
  const image = product.images?.[0]?.src;
  const path = `/product/${product.slug}`;
  const name = displayName(product.name);
  const inspired = inspiredBy(product);
  const price = currentPrice(product);
  const sizes = product.attributes?.find((attribute) => attribute.name === "Size")?.options;
  const sizeText = sizes?.length ? sizes.join(" / ") : "50 ml";
  const pricePrefix = product.type === "variable" ? "from Rs" : "Rs";

  // The designer name goes in the <title>/description (what people search for:
  // "Baccarat Rouge 540 impression Pakistan") but never in the product name
  // itself or the Product JSON-LD name — Merchant Center's counterfeit policy
  // can disapprove listings that carry another brand's name in the title.
  // Google cuts titles at ~60 chars; long designer names drop the " Pakistan"
  // suffix rather than lose the end of the original's name.
  const inspiredTitle = `${name} – Inspired by ${inspired} | Mehr Pakistan`;
  const title = inspired
    ? inspiredTitle.length > 62 ? `${name} – Inspired by ${inspired} | Mehr` : inspiredTitle
    : `${name} — Mehr`;
  const description = inspired
    ? truncate(
        `${name} by Mehr — a long-lasting ${inspired} impression. 40% parfum, ${sizeText}${
          price ? `, ${pricePrefix} ${price.toLocaleString("en-PK")}` : ""
        }. Cash on delivery & 1–2 day delivery in Karachi.`
      )
    : truncate(plainText(product.short_description || product.description || ""));

  return {
    title,
    description: description || undefined,
    alternates: { canonical: path },
    // openGraph fully replaces the layout's default (metadata objects are
    // shallowly merged per-segment, not deep-merged), so re-declare siteName
    // and fall back to the site logo when the product has no photo yet.
    openGraph: {
      title,
      description: description || undefined,
      siteName: "Mehr",
      type: "website",
      url: path,
      images: [{ url: image || "/logo.png" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description || undefined,
      images: [image || "/logo.png"],
    },
  };
}

// Mirrors the shipping/returns terms on /shipping-returns and /faq — keep in
// sync. Google's merchant listings (Shopping tab, free listings) flag products
// that don't declare these.
function shippingDetails(price: number) {
  return {
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: deliveryCost(price), currency: "PKR" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "PK" },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
      transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 5, unitCode: "DAY" },
    },
  };
}

const RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "PK",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 7,
  returnMethod: "https://schema.org/ReturnByMail",
};

function availability(stockStatus: string) {
  return stockStatus === "outofstock"
    ? "https://schema.org/OutOfStock"
    : stockStatus === "onbackorder"
    ? "https://schema.org/BackOrder"
    : "https://schema.org/InStock";
}

function offer(price: number, stockStatus: string, url: string) {
  return {
    "@type": "Offer",
    url,
    priceCurrency: "PKR",
    price: String(price),
    availability: availability(stockStatus),
    itemCondition: "https://schema.org/NewCondition",
    shippingDetails: shippingDetails(price),
    hasMerchantReturnPolicy: RETURN_POLICY,
  };
}

// Variable products (30 ml / 50 ml) are a ProductGroup with one Product per
// size, each with its own price and a ?size= URL that opens the PDP on that
// bottle. A single Offer would give Google one price (WooCommerce's minimum,
// the 30 ml) for a page that opens on 50 ml — a mismatch Google flags.
export function buildProductJsonLd(product: WCProduct, variations: WCVariation[] = []) {
  const url = `${SITE_URL}/product/${product.slug}`;
  const images = product.images?.length ? product.images.map((i) => i.src) : undefined;
  const description = plainText(product.description || product.short_description || "") || undefined;
  const brand = { "@type": "Brand", name: "Mehr" };
  const rating =
    product.rating_count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.average_rating,
            reviewCount: product.rating_count,
          },
        }
      : {};

  if (product.type === "variable" && variations.length > 0) {
    return {
      "@context": "https://schema.org",
      "@type": "ProductGroup",
      name: product.name,
      description,
      image: images,
      url,
      brand,
      productGroupID: product.sku || String(product.id),
      variesBy: ["https://schema.org/size"],
      hasVariant: variations.map((v) => {
        const size = sizeOf(v);
        return {
          "@type": "Product",
          name: `${product.name} ${size}`,
          sku: v.sku || `${product.id}-${v.id}`,
          size,
          image: v.image?.src || images?.[0],
          offers: offer(currentPrice(v), v.stock_status, `${url}?size=${sizeSlug(size)}`),
        };
      }),
      ...rating,
    };
  }

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: images,
    description,
    sku: product.sku || String(product.id),
    brand,
    offers: offer(currentPrice(product), product.stock_status, url),
    ...rating,
  };
}

// Home > Shop > [Category] > Product trail — lets Google show the breadcrumb
// path in search results instead of the raw /product/<slug> URL, and signals
// the product's place in the category hierarchy for crawling.
export function buildProductBreadcrumbJsonLd(product: WCProduct) {
  const category = product.categories?.find((c) => c.slug !== "uncategorized");
  const trail = [
    { name: "Home", item: `${SITE_URL}/` },
    { name: "Shop", item: `${SITE_URL}/shop` },
    ...(category ? [{ name: category.name, item: `${SITE_URL}/shop?category=${category.slug}` }] : []),
    { name: displayName(product.name), item: `${SITE_URL}/product/${product.slug}` },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: t.item })),
  };
}

// WooCommerce review objects include reviewer_email — never forward that to
// the client, the PDP only ever renders these public fields.
export function publicReview(r: any) {
  return {
    id: r.id,
    reviewer: r.reviewer,
    review: r.review,
    rating: r.rating,
    date_created: r.date_created,
  };
}
