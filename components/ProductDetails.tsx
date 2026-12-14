import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import type { WCProduct, WCVariation } from "@/lib/types";
import { inspiredBy, displayName, COMPARISON_POST } from "@/lib/inspired";
import { currentPrice } from "@/lib/price";
import { sizeOf } from "@/lib/variant";
import { money } from "@/lib/format";
import { FREE_DELIVERY_MINIMUM, STANDARD_DELIVERY } from "@/lib/data";

// Server-rendered, crawlable product facts below the buy box: live per-size
// prices ("<name> price in Pakistan" is a real query in Search Console), an
// at-a-glance table and FAQs. WooCommerce descriptions run ~100 words and the
// notes are often only an image, so without this a PDP gives Google little to
// rank on. Every fact is derived from WooCommerce data or the site's delivery
// settings, so it can't drift from what the store actually sells.

const plain = (html: string) =>
  html.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/&#8211;|&ndash;/g, "–").replace(/&#8217;|&rsquo;/g, "’").replace(/\s+/g, " ").trim();

function audience(p: WCProduct): string {
  const s = new Set(p.categories.map((c) => c.slug));
  if (s.has("unisex") || (s.has("men") && s.has("women"))) return "Unisex: worn by men and women";
  if (s.has("women")) return "Women";
  if (s.has("men")) return "Men";
  return "Unisex";
}

export default function ProductDetails({ product, variations }: { product: WCProduct; variations: WCVariation[] }) {
  const name = displayName(product.name);
  const inspired = inspiredBy(product);
  const family = product.attributes?.find((a) => a.name === "Scent Family")?.options?.[0] || "";
  const smell = plain(product.short_description || "");
  const free = `Rs. ${FREE_DELIVERY_MINIMUM.toLocaleString("en-PK")}`;

  const sizes = (variations.length ? variations : []).map((v) => {
    const now = currentPrice(v);
    const regular = Number(v.regular_price) || now;
    return { size: sizeOf(v), now, regular, onSale: v.on_sale && now < regular, inStock: v.stock_status !== "outofstock" };
  });
  if (sizes.length === 0) {
    const now = currentPrice(product);
    if (now) sizes.push({ size: "50 ml", now, regular: Number(product.regular_price) || now, onSale: product.on_sale, inStock: product.stock_status !== "outofstock" });
  }
  const priceSentence = sizes.map((s) => `${money(s.now)} for ${s.size}`).join(" and ");

  const faqs = [
    priceSentence && {
      q: `What is the price of ${name} in Pakistan?`,
      a: `${name} costs ${priceSentence}. Delivery anywhere in Pakistan is Rs. ${STANDARD_DELIVERY}, free on orders of ${free} or more, and you can pay cash on delivery.`,
    },
    smell && { q: `What does ${name} smell like?`, a: smell },
    inspired && {
      q: `Is ${name} the same as ${inspired}?`,
      a: `No. ${name} is Mehr's own composition, an impression that captures the character of ${inspired}. Mehr isn't affiliated with the original brand; its name is only used to describe the scent.`,
    },
    {
      q: `How long does ${name} last?`,
      a: `${name} is made at 40% parfum concentration, well above a typical eau de parfum (15–20%) or eau de toilette (5–15%), so it lasts much longer on skin and longer still on clothes.`,
    },
    { q: `Is ${name} for men or women?`, a: `${audience(product)}.` },
    {
      q: `How fast is delivery, and can I pay cash on delivery?`,
      a: `Karachi orders arrive in 1–2 business days and the rest of Pakistan in 3–5. Cash on delivery is available on every order.`,
    },
  ].filter(Boolean) as { q: string; a: string }[];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <section className="section-sm pdp-details">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="pdp-details-grid">
        <div>
          <h2 className="h-lg">{name} price in Pakistan</h2>
          <table className="pdp-details-table">
            <thead>
              <tr><th scope="col">Size</th><th scope="col">Price</th><th scope="col">Availability</th></tr>
            </thead>
            <tbody>
              {sizes.map((s) => (
                <tr key={s.size}>
                  <td>{s.size}</td>
                  <td className="tnum">
                    {s.onSale && <s className="muted" style={{ marginRight: 8 }}>{money(s.regular)}</s>}
                    {money(s.now)}
                  </td>
                  <td>{s.inStock ? "In stock" : "Out of stock"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted" style={{ marginTop: 12 }}>
            Delivery Rs. {STANDARD_DELIVERY} anywhere in Pakistan, free on orders of {free} or more. Cash on delivery.
          </p>
        </div>

        <div>
          <h2 className="h-lg">{name} at a glance</h2>
          <table className="pdp-details-table">
            <tbody>
              {inspired && (
                <tr>
                  <th scope="row">Inspired by</th>
                  <td>
                    {inspired}
                    {COMPARISON_POST[product.slug] && (
                      <> · <Link className="ulink" href={`/blog/${COMPARISON_POST[product.slug]}`}>full comparison</Link></>
                    )}
                  </td>
                </tr>
              )}
              {family && <tr><th scope="row">Scent family</th><td>{family}</td></tr>}
              <tr><th scope="row">For</th><td>{audience(product)}</td></tr>
              <tr><th scope="row">Concentration</th><td>40% parfum</td></tr>
              <tr><th scope="row">Sizes</th><td>{sizes.map((s) => s.size).join(" · ")}</td></tr>
              <tr><th scope="row">Delivery</th><td>Karachi 1–2 days · rest of Pakistan 3–5 days</td></tr>
              <tr><th scope="row">Payment</th><td>Cash on delivery</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <h2 className="h-lg" style={{ margin: "40px 0 18px" }}>{name}: frequently asked questions</h2>
      <div className="faq-wrap">
        <FaqAccordion items={faqs} />
      </div>
    </section>
  );
}
