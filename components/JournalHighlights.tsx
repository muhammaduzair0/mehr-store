import Image from "next/image";
import Link from "next/link";
import { wp, featuredImage, stripHtml, decodeEntities, type WPPost } from "@/lib/wordpress";
import { COMPARISON_POST } from "@/lib/inspired";

// Homepage links straight into the journal. The homepage is the page Google
// crawls most often; until this section existed it linked only to /blog, and
// most posts sat "unknown to Google" in Search Console despite being in the
// sitemap. Direct links from here get them discovered and pass them weight.

// Evergreen guides shown as cards, in this order (only those that exist).
const FEATURED = [
  "best-long-lasting-perfumes-pakistan",
  "how-to-make-perfume-last-longer-karachi",
  "perfume-gift-ideas-pakistan-eid-wedding",
  "parfum-vs-edp-vs-edt-vs-attar",
];

const COMPARISON_SLUGS = new Set(Object.values(COMPARISON_POST));

export default async function JournalHighlights() {
  let posts: WPPost[] = [];
  try {
    posts = await wp.getPosts({ per_page: "50" });
  } catch {
    return null;
  }
  if (!Array.isArray(posts) || posts.length === 0) return null;

  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  const featured = FEATURED.map((s) => bySlug.get(s)).filter(Boolean) as WPPost[];
  const comparisons = posts.filter((p) => COMPARISON_SLUGS.has(p.slug));
  if (featured.length === 0 && comparisons.length === 0) return null;

  return (
    <section className="section">
      <div className="wrap">
        <div className="center" style={{ maxWidth: "52ch", marginInline: "auto", marginBottom: 32 }}>
          <p className="eyebrow">From the journal</p>
          <h2 className="h-lg" style={{ marginTop: 16 }}>Perfume guides for Pakistan</h2>
        </div>

        {featured.length > 0 && (
          <div className="blog-grid">
            {featured.map((post) => {
              const image = featuredImage(post);
              const title = decodeEntities(post.title.rendered);
              return (
                <article className="blog-card" key={post.id}>
                  <Link className="blog-card-media" href={`/blog/${post.slug}`}>
                    {image ? <Image src={image} alt={title} fill style={{ objectFit: "contain" }} /> : <div className="ph" />}
                  </Link>
                  <h3 className="blog-card-title">
                    <Link href={`/blog/${post.slug}`}>{title}</Link>
                  </h3>
                  <p className="blog-card-excerpt">{stripHtml(post.excerpt.rendered).slice(0, 120)}</p>
                </article>
              );
            })}
          </div>
        )}

        {comparisons.length > 0 && (
          <div style={{ marginTop: 40 }}>
            <h3 className="h-md" style={{ fontWeight: 300 }}>Designer impressions, compared</h3>
            <p className="muted karachi-areas">
              {comparisons.map((post, i) => (
                <span key={post.id}>
                  {i > 0 && " · "}
                  <Link className="ulink" href={`/blog/${post.slug}`}>
                    {decodeEntities(post.title.rendered)}
                  </Link>
                </span>
              ))}
            </p>
          </div>
        )}

        <p style={{ marginTop: 24 }}>
          <Link className="ulink" href="/blog">Read the full journal &rarr;</Link>
        </p>
      </div>
    </section>
  );
}
