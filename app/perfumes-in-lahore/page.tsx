import Link from "next/link";
import type { Metadata } from "next";
import CityLanding from "@/components/CityLanding";
import { FREE_DELIVERY_MINIMUM, STANDARD_DELIVERY } from "@/lib/data";
import { WHATSAPP_URL } from "@/lib/contact";

// Local landing page for "perfume in Lahore"-type searches. Delivery facts must
// match /shipping-returns: ships in 1–2 business days, arrives in 3–5.
export const revalidate = 300;

const PATH = "/perfumes-in-lahore";
const DESCRIPTION =
  "Long-lasting 40% parfum perfumes delivered to Lahore in 3–5 days with cash on delivery. Impressions of Baccarat Rouge 540, Imperial Valley, Black Opium and more.";

export const metadata: Metadata = {
  title: "Long-Lasting Perfumes in Lahore — Cash on Delivery | Mehr",
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: "Long-Lasting Perfumes in Lahore — Mehr",
    description: DESCRIPTION,
    siteName: "Mehr",
    type: "website",
    url: PATH,
  },
};

const free = `Rs. ${FREE_DELIVERY_MINIMUM.toLocaleString("en-PK")}`;

const AREAS = [
  "DHA Lahore", "Gulberg", "Johar Town", "Model Town", "Bahria Town Lahore", "Wapda Town", "Lahore Cantt",
  "Allama Iqbal Town", "Faisal Town", "Garden Town", "Township", "Valencia", "Askari", "Samanabad",
  "Shadman", "Cavalry Ground", "Lake City", "Raiwind Road", "Sabzazar", "Walled City",
];

const FAQS = [
  {
    q: "How long does perfume delivery to Lahore take?",
    a: "We ship every order from Karachi within 1–2 business days, and it reaches Lahore in 3–5 business days.",
  },
  {
    q: "Is cash on delivery available in Lahore?",
    a: "Yes. Cash on delivery is available on every order to Lahore, so you pay when your perfume arrives at your door.",
  },
  {
    q: "How much is delivery to Lahore?",
    a: `Delivery to Lahore costs Rs. ${STANDARD_DELIVERY} and is free on orders of ${free} or more before coupons. It's the same rate as anywhere else in Pakistan.`,
  },
  {
    q: "Do you have a shop in Lahore?",
    a: "No. Mehr is a Karachi-based online fragrance house with no walk-in shops. Order on the website or on WhatsApp and we deliver to any address in Lahore.",
  },
  {
    q: "Which Mehr perfume lasts best in Lahore's summer?",
    a: "For hot days, go fresh: Vasl (inspired by Azzaro Wanted) and Humnafas (inspired by Fragrance One Office for Men). All Mehr perfumes are 40% parfum, so even the fresh ones last for hours.",
  },
  {
    q: "What's a good perfume for a winter wedding in Lahore?",
    a: "Rich, warm scents shine on cold wedding nights: Majesty (inspired by Gissah Imperial Valley), Timeless Aura (inspired by Initio Oud for Greatness) or Arwaah (inspired by Tom Ford Black Orchid).",
  },
];

export default function LahorePage() {
  return (
    <CityLanding
      path={PATH}
      city="Lahore"
      eyebrow="Lahore · Delivered in 3–5 days"
      heading="Long-lasting perfumes in Lahore"
      lead={
        <>
          Lahore&apos;s summers are fierce and its wedding season barely stops. Every Mehr scent is made at 40% parfum
          concentration to keep up, and reaches any address in Lahore in 3–5 days with cash on delivery.
        </>
      }
      points={[
        "Delivered anywhere in Lahore in 3–5 business days",
        "Cash on delivery: pay when it arrives",
        `Free delivery on orders of ${free} or more`,
        "40% parfum concentration, in 30 ml and 50 ml bottles",
      ]}
      sections={[
        {
          heading: "A perfume for every Lahore season",
          body: (
            <>
              <p>
                <strong>Summer (May to September):</strong> when the afternoon heat hits 45°C, heavy scents turn cloying.
                Reach for something fresh: <Link href="/product/vasl">Vasl</Link> (inspired by Azzaro Wanted) or{" "}
                <Link href="/product/humnafas">Humnafas</Link> (inspired by Fragrance One Office for Men).
              </p>
              <p>
                <strong>Winter (November to February):</strong> foggy evenings and cold nights are made for oud, amber and
                leather. Try <Link href="/product/majesty">Majesty</Link> (Gissah Imperial Valley),{" "}
                <Link href="/product/timeless-aura">Timeless Aura</Link> (Initio Oud for Greatness) or{" "}
                <Link href="/product/memory-of-you">Memory of You</Link> (Afnan 9PM Elixir).
              </p>
              <p>
                <strong>For her, all year:</strong> <Link href="/product/velvet-sky">Velvet Sky</Link> (Carolina Herrera
                Good Girl), <Link href="/product/moonlight">Moonlight</Link> (YSL Black Opium) and{" "}
                <Link href="/product/whisper">Whisper</Link> (YSL Libre).
              </p>
            </>
          ),
        },
        {
          heading: "Dressing for shaadi season",
          body: (
            <>
              <p>
                A Lahori wedding runs over several nights, and each one calls for a different scent. Something soft and
                sweet suits a daytime mehndi; the baraat and walima call for a richer trail that lasts through a long
                evening. A high-concentration parfum matters here: it&apos;s still there when the night ends.
              </p>
              <p>
                <Link href="/product/elia">Elia</Link> (inspired by Baccarat Rouge 540) works for men and women alike,
                and <Link href="/product/arwaah">Arwaah</Link> (Tom Ford Black Orchid) is made for winter evenings. Need a
                gift? See our guide to <Link href="/blog/perfume-gift-ideas-pakistan-eid-wedding">perfume gifts for Eid and
                weddings</Link>, or the <Link href="/blog/best-perfumes-men-women-pakistan-occasion">best perfume for
                each occasion</Link>.
              </p>
            </>
          ),
        },
        {
          heading: "Why Lahore orders Mehr",
          body: (
            <>
              <p>
                Designer perfumes cost Rs. 30,000 or more in Lahore&apos;s malls. Each Mehr scent is our own impression of a
                fragrance you already know, at a price that makes sense for everyday wear. See every match on our{" "}
                <Link href="/inspired-by">Inspired By</Link> page.
              </p>
              <p>
                Not sure which to pick? Take the <Link href="/find-your-scent">scent quiz</Link>, or message us on{" "}
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">WhatsApp</a> and we&apos;ll help you
                choose.
              </p>
            </>
          ),
        },
      ]}
      areasHeading="We deliver across Lahore"
      areas={AREAS}
      faqs={FAQS}
    />
  );
}
