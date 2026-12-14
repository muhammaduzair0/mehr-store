import Link from "next/link";
import type { ReactNode } from "react";
import FaqAccordion from "@/components/FaqAccordion";
import ProductGrid from "@/components/ProductGrid";
import { wc } from "@/lib/woocommerce";
import type { WCProduct } from "@/lib/types";
import { SITE_URL } from "@/lib/site";

// Shared layout for the out-of-Karachi city landing pages (Lahore, Islamabad).
// Each page passes its OWN copy, areas and FAQs: near-identical city pages with
// only the name swapped are "doorway pages" under Google's spam policy, so the
// content per city must genuinely differ. Delivery facts must match
// /shipping-returns and /faq (ships in 1–2 days, arrives in 3–5 outside Karachi).

export type CityFaq = { q: string; a: string };

export interface CityLandingProps {
  path: string;
  city: string;
  eyebrow: string;
  heading: string;
  lead: ReactNode;
  points: string[];
  sections: { heading: string; body: ReactNode }[];
  areasHeading: string;
  areas: string[];
  faqs: CityFaq[];
}

async function getProducts(): Promise<WCProduct[]> {
  try {
    const data = await wc.getProducts({ per_page: "100", status: "publish" });
    const list: WCProduct[] = Array.isArray(data) ? data : [];
    // Best seller first, then the rest in catalogue order.
    return [...list.filter((p) => p.slug === "majesty"), ...list.filter((p) => p.slug !== "majesty")];
  } catch {
    return [];
  }
}

export default async function CityLanding(props: CityLandingProps) {
  const { path, city, eyebrow, heading, lead, points, sections, areasHeading, areas, faqs } = props;
  const products = await getProducts();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: `Perfumes in ${city}`, item: `${SITE_URL}${path}` },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <section className="shop-hero">
        <div className="wrap">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="h-xl">{heading}</h1>
          <p className="lead" style={{ maxWidth: "60ch", marginTop: 14 }}>{lead}</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 22 }}>
            <Link className="btn btn-primary" href="/shop">Shop all perfumes</Link>
            <Link className="btn btn-outline" href="/inspired-by">Find your designer favourite</Link>
          </div>
        </div>
      </section>

      <div className="wrap" style={{ paddingBottom: 80 }}>
        <ul className="pdp-assure karachi-points">
          {points.map((p) => <li key={p}>{p}</li>)}
        </ul>

        {sections.map((s, i) => (
          <section key={s.heading} className="policy-block" style={{ marginTop: i === 0 ? 48 : 40 }}>
            <h2 className="h-lg">{s.heading}</h2>
            <div className="blog-post-body" style={{ maxWidth: "70ch" }}>{s.body}</div>
          </section>
        ))}

        <section style={{ marginTop: 48 }}>
          <h2 className="h-lg">Shop perfumes with {city} delivery</h2>
          <p className="muted" style={{ margin: "8px 0 24px" }}>
            Impressions of the world&apos;s most-loved fragrances, made to last.
          </p>
          <ProductGrid products={products} />
        </section>

        <section className="policy-block" style={{ marginTop: 40 }}>
          <h2 className="h-md" style={{ fontWeight: 300 }}>{areasHeading}</h2>
          <p className="muted karachi-areas">{areas.join(" · ")} — and every other area.</p>
          <p className="muted" style={{ marginTop: 10 }}>
            We also deliver to <Link className="ulink" href="/perfumes-in-karachi">Karachi</Link>
            {path !== "/perfumes-in-lahore" && <>, <Link className="ulink" href="/perfumes-in-lahore">Lahore</Link></>}
            {path !== "/perfumes-in-islamabad" && <>, <Link className="ulink" href="/perfumes-in-islamabad">Islamabad &amp; Rawalpindi</Link></>}
            {" "}and every city in Pakistan.
          </p>
        </section>

        <section style={{ marginTop: 48 }}>
          <h2 className="h-lg" style={{ marginBottom: 18 }}>Perfume delivery in {city} — FAQs</h2>
          <div className="faq-wrap">
            <FaqAccordion items={faqs} />
          </div>
        </section>
      </div>
    </main>
  );
}
