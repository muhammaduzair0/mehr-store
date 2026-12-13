export const FREE_DELIVERY_MINIMUM = 5000;
export const STANDARD_DELIVERY = 200;

export function deliveryCost(subtotal: number) {
  return Math.round(subtotal * 100) >= FREE_DELIVERY_MINIMUM * 100 ? 0 : STANDARD_DELIVERY;
}

/** 11.11 sale window — the announcement bar shows the sale until this moment
 * (Pakistan time). Product sale prices end at the same time in WooCommerce. */
export const SALE_END = new Date("2026-11-11T23:59:59+05:00");
