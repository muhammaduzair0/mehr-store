import Link from "next/link";
import type { Metadata } from "next";
import CityLanding from "@/components/CityLanding";
import { FREE_DELIVERY_MINIMUM, STANDARD_DELIVERY } from "@/lib/data";
import { WHATSAPP_URL } from "@/lib/contact";

// Local landing page for "perfume in Islamabad / Rawalpindi" searches — the
// twin cities share one page (same delivery, overlapping searchers). Delivery
// facts must match /shipping-returns: ships in 1–2 business days, arrives in 3–5.
export const revalidate = 300;

const PATH = "/perfumes-in-islamabad";
const DESCRIPTION =
  "Long-lasting 40% parfum perfumes delivered to Islamabad and Rawalpindi in 3–5 days with cash on delivery. Office scents, winter ouds and designer impressions.";

export const metadata: Metadata = {
  title: "Perfumes in Islamabad & Rawalpindi — Cash on Delivery | Mehr",
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    title: "Long-Lasting Perfumes in Islamabad & Rawalpindi — Mehr",
    description: DESCRIPTION,
    siteName: "Mehr",
    type: "website",
    url: PATH,
  },
};

const free = `Rs. ${FREE_DELIVERY_MINIMUM.toLocaleString("en-PK")}`;

const AREAS = [
  "F-6", "F-7", "F-8", "F-10", "F-11", "E-7", "E-11", "G-9", "G-10", "G-11", "G-13", "I-8", "Blue Area",
  "DHA Islamabad", "Bahria Town", "Gulberg Greens", "B-17", "PWD", "Saddar Rawalpindi", "Satellite Town",
  "Chaklala", "Westridge", "Askari", "Bahria Town Rawalpindi",
];

const FAQS = [
  {
    q: "How long does perfume delivery to Islamabad take?",
    a: "We ship every order from Karachi within 1–2 business days, and it reaches Islamabad or Rawalpindi in 3–5 business days.",
  },
  {
    q: "Do you deliver to Rawalpindi too?",
    a: "Yes. We deliver to every area of Rawalpindi, including Saddar, Satellite Town, Chaklala and Bahria Town, on the same 3–5 day timeline as Islamabad.",
  },
  {
    q: "Is cash on delivery available in Islamabad and Rawalpindi?",
    a: "Yes. Cash on delivery is available on every order, so you pay when your perfume arrives.",
  },
  {
    q: "How much is delivery to Islamabad?",
    a: `Delivery costs Rs. ${STANDARD_DELIVERY} and is free on orders of ${free} or more before coupons. It's the same rate across Pakistan.`,
  },
  {
    q: "What's a good office perfume?",
    a: "Humnafas (inspired by Fragrance One Office for Men) is clean and close to the skin: noticeable in a meeting, never overpowering in a shared office. Elia (inspired by Baccarat Rouge 540) is a polished option for men and women.",
  },
  {
    q: "Which perfume suits Islamabad's cold winters?",
    a: "Cold air mutes light scents, so winter is the time for depth: Arwaah (inspired by Tom Ford Black Orchid), Memory of You (inspired by Afnan 9PM Elixir) or Timeless Aura (inspired by Initio Oud for Greatness).",
  },
];

export default function IslamabadPage() {
  return (
    <CityLanding
      path={PATH}
      city="Islamabad & Rawalpindi"
      eyebrow="Islamabad & Rawalpindi · Delivered in 3–5 days"
      heading="Long-lasting perfumes in Islamabad & Rawalpindi"
      lead={
        <>
          The twin cities get real seasons: mild springs, warm summers and properly cold winters. Every Mehr scent is a
          40% parfum, delivered to any address in Islamabad or Rawalpindi in 3–5 days with cash on delivery.
        </>
      }
      points={[
        "Delivered across Islamabad and Rawalpindi in 3–5 business days",
        "Cash on delivery: pay when it arrives",
        `Free delivery on orders of ${free} or more`,
        "40% parfum concentration, in 30 ml and 50 ml bottles",
      ]}
      sections={[
        {
          heading: "From Blue Area to the weekend",
          body: (
            <>
              <p>
                <strong>For the office:</strong> a work scent should be noticed, not announced.{" "}
                <Link href="/product/humnafas">Humnafas</Link> (inspired by Fragrance One Office for Men) is clean and
                close to the skin, and <Link href="/product/elia">Elia</Link> (inspired by Baccarat Rouge 540) is a
                polished choice for men and women.
              </p>
              <p>
                <strong>Spring and autumn:</strong> the Margalla weather is perfect for something versatile, like{" "}
                <Link href="/product/kafka">Kafka</Link> (Ahmed Al Maghribi Marj) or{" "}
                <Link href="/product/07">07</Link> (Reef 33).
              </p>
              <p>
                <strong>For her:</strong> <Link href="/product/whisper">Whisper</Link> (YSL Libre),{" "}
                <Link href="/product/velvet-sky">Velvet Sky</Link> (Carolina Herrera Good Girl) and{" "}
                <Link href="/product/moonlight">Moonlight</Link> (YSL Black Opium).
              </p>
            </>
          ),
        },
        {
          heading: "Made for cold winter evenings",
          body: (
            <>
              <p>
                From December to February, temperatures drop close to freezing, and cold air flattens light, citrusy
                scents. Winter is when warm, deep perfumes come into their own:{" "}
                <Link href="/product/arwaah">Arwaah</Link> (Tom Ford Black Orchid),{" "}
                <Link href="/product/memory-of-you">Memory of You</Link> (Afnan 9PM Elixir),{" "}
                <Link href="/product/timeless-aura">Timeless Aura</Link> (Initio Oud for Greatness) and our best seller{" "}
                <Link href="/product/majesty">Majesty</Link> (Gissah Imperial Valley).
              </p>
              <p>
                New to wearing perfume in winter? Our guide on{" "}
                <Link href="/blog/how-to-choose-signature-perfume-pakistan">choosing a signature scent</Link> explains how
                notes behave in different weather.
              </p>
            </>
          ),
        },
        {
          heading: "Why the twin cities order Mehr",
          body: (
            <>
              <p>
                Designer perfumes cost Rs. 30,000 or more in Islamabad&apos;s malls. Each Mehr scent is our own impression
                of a fragrance you already know, made at 40% parfum concentration and priced for everyday wear. See every
                match on our <Link href="/inspired-by">Inspired By</Link> page.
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
      areasHeading="We deliver across Islamabad & Rawalpindi"
      areas={AREAS}
      faqs={FAQS}
    />
  );
}
