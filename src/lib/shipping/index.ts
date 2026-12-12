import "server-only";
import type { ShippingProvider } from "./provider";
import { sendcloud } from "./sendcloud";

export * from "./provider";

/** Transporteur utilisé par la boutique (variable SHIPPING_PROVIDER, Sendcloud par défaut). */
export function getShippingProvider(): ShippingProvider {
  switch (process.env.SHIPPING_PROVIDER ?? "sendcloud") {
    // case "boxtal": return boxtal;  ← à ajouter le jour où l'on change de prestataire
    default:
      return sendcloud;
  }
}
