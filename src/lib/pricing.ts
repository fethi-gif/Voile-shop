/**
 * Calcul du montant d'une commande — utilisé côté SERVEUR uniquement pour
 * le paiement (les prix envoyés par le navigateur ne sont jamais crus).
 * Fonctions pures, testées dans tests/unit/pricing.test.ts.
 */

export type ShippingMethod = "colissimo" | "mondial_relay";

export type PricingSettings = {
  free_shipping_threshold_cents: number;
  colissimo_price_cents: number;
  mondial_relay_price_cents: number;
};

export type PricedLine = { unitPriceCents: number; quantity: number };

export function subtotalOf(lines: PricedLine[]) {
  return lines.reduce((sum, l) => sum + l.unitPriceCents * l.quantity, 0);
}

export function shippingCost(method: ShippingMethod, subtotalCents: number, s: PricingSettings) {
  if (subtotalCents >= s.free_shipping_threshold_cents) return 0;
  return method === "colissimo" ? s.colissimo_price_cents : s.mondial_relay_price_cents;
}

export function computeTotals(lines: PricedLine[], method: ShippingMethod, s: PricingSettings, discountCents = 0) {
  const subtotal = subtotalOf(lines);
  const discount = Math.min(Math.max(0, discountCents), subtotal);
  // Le seuil de livraison offerte s'apprécie après remise
  const shipping = shippingCost(method, subtotal - discount, s);
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
