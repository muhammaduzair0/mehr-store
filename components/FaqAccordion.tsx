"use client";

import { useState } from "react";

export type FaqItem = { q: string; a: React.ReactNode };

export default function FaqAccordion({ items, defaultOpen = 0 }: { items: FaqItem[]; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  return (
    <div className="faq-list">
      {items.map((item, i) => (
        <div className="faq-item" key={item.q}>
          <button
            type="button"
            className="faq-q"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
          >
            {item.q}
            <span className={"faq-plus" + (open === i ? " open" : "")} aria-hidden="true" />
          </button>
          {/* Every answer stays in the HTML (closed ones are `hidden`), so
              search engines can read and index all of them — not only the
              one that happens to be open on first render. */}
          <div className="faq-a" hidden={open !== i}>{item.a}</div>
        </div>
      ))}
    </div>
  );
}
