"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { choice, choose, configured, track } from "@/lib/meta";

function subscribe(update: () => void) {
  window.addEventListener("mehr-consent", update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener("mehr-consent", update);
    window.removeEventListener("storage", update);
  };
}

export default function MetaPixel() {
  const path = usePathname();
  const consent = useSyncExternalStore(subscribe, choice, () => undefined);
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (!configured || consent !== "yes" || last.current === path) return;
    last.current = path;
    track("PageView");
  }, [path, consent]);

  if (!configured || consent === undefined) return null;
  if (consent !== null && path !== "/privacy") return null;
  return (
    <aside aria-label="Advertising cookies" style={{
      position: consent === null ? "fixed" : "relative", bottom: 0, left: 0,
      zIndex: 100, background: "#fff", color: "#222", padding: 18,
      width: "100%", boxShadow: "0 -2px 14px #0001", textAlign: "center",
    }}>
      <p style={{ marginBottom: 12 }}>
        Allow Meta Pixel cookies to share browsing and purchase activity with Meta for ad measurement?
        {" "}<a href="/privacy" style={{ textDecoration: "underline" }}>Privacy policy</a>
        {consent && (consent === "yes" ? " · Allowed" : " · Declined")}
      </p>
      {(["no", "yes"] as const).map(value => (
        <button key={value} className="btn" style={{ border: "1px solid", margin: 4 }}
          onClick={() => { choose(value); if (consent !== null) location.reload(); }}>
          {value === "yes" ? "Allow" : "Decline"}
        </button>
      ))}
    </aside>
  );
}

// Product details can arrive after the layout during streamed navigation.
export function ProductView({ id }: { id: number }) {
  const consent = useSyncExternalStore(subscribe, choice, () => undefined);
  const viewed = useRef<number | null>(null);
  useEffect(() => {
    if (consent !== "yes" || viewed.current === id) return;
    viewed.current = id;
    track("ViewContent", { content_type: "product", content_ids: [String(id)] });
  }, [consent, id]);
  return null;
}
