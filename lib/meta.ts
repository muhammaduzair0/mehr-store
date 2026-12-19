const id = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "1659717132140692").trim();
export const configured = !!id && /^\d+$/.test(id);
const preference = "mehr-meta-consent";
type Pixel = ((...args: unknown[]) => void) & {
  queue: unknown[][];
  push?: Pixel;
  callMethod?: (...args: unknown[]) => void;
};
type PixelWindow = Window & { fbq?: Pixel; _fbq?: Pixel };

export function choice() {
  try { return localStorage.getItem(preference); } catch { return "no"; }
}

export function choose(value: "yes" | "no") {
  try { localStorage.setItem(preference, value); } catch { return; }
  if (value === "no") (window as PixelWindow).fbq?.("consent", "revoke");
  window.dispatchEvent(new Event("mehr-consent"));
}

let initialized = false;
// The Meta-managed Conversions API mirrors this Pixel. Use the WooCommerce
// order ID for both deliveries, never the order key or customer details.
const sentPurchases = new Set<string>();

export function track(...args:
  | [event: "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout", params?: Record<string, unknown>]
  | [event: "Purchase", params: ReturnType<typeof basket>, orderId: number]
) {
  const [event, params = {}, orderId] = args;
  if (!configured || typeof window === "undefined" || choice() !== "yes") return;
  if (/^\/(account|order-confirmation)(\/|$)/.test(location.pathname) ||
      /[?&](key|token|email|password)=/i.test(location.search)) return;
  try {
    const w = window as PixelWindow;
    if (!w.fbq) {
      const fbq: Pixel = Object.assign(function (...args: unknown[]) {
        if (fbq.callMethod) fbq.callMethod(...args);
        else fbq.queue.push(args);
      }, { queue: [] as unknown[][], loaded: true, disablePushState: true, version: "2.0" });
      // Next.js navigation is tracked explicitly in MetaPixel.
      fbq.push = fbq;
      w.fbq = w._fbq = fbq;
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
    }
    if (!initialized) {
      w.fbq("set", "autoConfig", false, id);
      w.fbq("init", id);
      initialized = true;
    }
    if (event === "Purchase") {
      if (!Number.isSafeInteger(orderId) || orderId < 1) return;
      const eventID = "mehr-purchase-" + orderId;
      const key = "mehr:sent:" + id + ":" + eventID;
      if (sentPurchases.has(key)) return;
      try { if (sessionStorage.getItem(key)) return; } catch { /* memory fallback */ }
      w.fbq("trackSingle", id, event, params, { eventID });
      sentPurchases.add(key);
      try { sessionStorage.setItem(key, "1"); } catch { /* memory fallback */ }
    } else {
      w.fbq("trackSingle", id, event, params);
    }
  } catch { /* Tracking must never interrupt checkout. */ }
}

export function basket(items: { id: string; qty: number }[], value: number) {
  return {
    currency: "PKR", value, content_type: "product",
    contents: items.map(i => ({ id: i.id, quantity: i.qty })),
    num_items: items.reduce((sum, i) => sum + i.qty, 0),
  };
}
