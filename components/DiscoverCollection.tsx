import { wc } from "@/lib/woocommerce";
import type { WCProduct, WCVariation } from "@/lib/types";
import DiscoverCollectionCarousel from "@/components/DiscoverCollectionCarousel";

const is50ml = (v: WCVariation) =>
  v.attributes.some((a) => /\b50\s*ml\b/i.test(a.option));

async function with50mlPrice(p: WCProduct): Promise<WCProduct> {
  if (p.type !== "variable") return p;
  try {
    const variations: WCVariation[] = await wc.getProductVariations(p.id, { per_page: "50" });
    const v = Array.isArray(variations) ? variations.find(is50ml) : undefined;
    if (!v) return p;
    return { ...p, price: v.price, regular_price: v.regular_price, sale_price: v.sale_price, on_sale: v.on_sale };
  } catch {
    return p;
  }
}

interface DiscoverCollectionProps {
  heading?: string;
  /** How many newest products to show */
  limit?: number;
}

export default async function DiscoverCollection({
  heading = "Discover Our Newest Collection",
  limit = 6,
}: DiscoverCollectionProps) {
  let products: WCProduct[] = [];
  try {
    const data = await wc.getProducts({ per_page: String(limit), orderby: "date", order: "desc" });
    products = Array.isArray(data) ? data : [];
  } catch {
    products = [];
  }

  // A variable product's own price is its cheapest variation (30ml). Show the
  // 50ml bottle's price instead, matching the size the PDP opens on.
  products = await Promise.all(products.map(with50mlPrice));

  if (!products.length) return null;

  return <DiscoverCollectionCarousel heading={heading} products={products} />;
}
