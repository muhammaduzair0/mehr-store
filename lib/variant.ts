import type { WCVariation } from "@/lib/types";

// Size helpers shared by the PDP, Product JSON-LD and the Merchant Center feed,
// so all three agree on which bottle a URL like /product/majesty?size=30ml
// means. Dependency-free: imported by both server and client code.

/** The variation's size label as stored in WooCommerce, e.g. "50 ml". */
export function sizeOf(v: Pick<WCVariation, "attributes">): string {
  const attr = v.attributes.find((a) => a.name.toLowerCase() === "size") || v.attributes[0];
  return attr?.option || "";
}

/** URL-safe form of a size label: "50 ml" -> "50ml". */
export function sizeSlug(size: string): string {
  return size.toLowerCase().replace(/\s+/g, "");
}

/** The PDP's default bottle: 50 ml when the product has one, else the first size. */
export function pickDefaultSize(sizes: string[], requested?: string | null): string | null {
  if (requested) {
    const match = sizes.find((s) => sizeSlug(s) === sizeSlug(requested));
    if (match) return match;
  }
  return sizes.find((s) => /\b50\s*ml\b/i.test(s)) ?? sizes[0] ?? null;
}
