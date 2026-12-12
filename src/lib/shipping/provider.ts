/**
 * Couche d'abstraction « transporteur ».
 * Le site ne parle qu'à cette interface : pour passer de Sendcloud à Boxtal,
 * il suffit d'écrire un nouveau fichier qui l'implémente (ex. boxtal.ts)
 * et de changer la variable SHIPPING_PROVIDER.
 */

export type Carrier = "colissimo" | "mondial_relay";

export type RelayPoint = {
  id: string;
  name: string;
  street: string;
  postalCode: string;
  city: string;
  latitude: number;
  longitude: number;
  distanceMeters: number | null;
  carrier: string;
  openingTimes: string[] | null;
};

export type ShipmentAddress = {
  name: string;
  line1: string;
  line2?: string | null;
  postalCode: string;
  city: string;
  countryCode: "FR";
  phone?: string | null;
  email?: string | null;
};

export type LabelRequest = {
  orderNumber: string;
  carrier: Carrier;
  to: ShipmentAddress;
  from: ShipmentAddress;
  relayPointId?: string | null;
  weightKg: number;
  orderTotalCents: number;
};

export type CreatedLabel = {
  provider: string;
  shipmentId: string;
  parcelId: string;
  trackingNumber: string;
  trackingUrl: string | null;
  carrier: string;
};

export type TrackingUpdate = {
  parcelId: string | null;
  trackingNumber: string | null;
  delivered: boolean;
  statusMessage: string;
};

export type LabelFormat = "A4" | "A6";

export interface ShippingProvider {
  readonly name: string;
  /** Les clés sont-elles configurées ? */
  isConfigured(): boolean;
  searchRelayPoints(postalCode: string, city?: string): Promise<RelayPoint[]>;
  createLabel(request: LabelRequest): Promise<CreatedLabel>;
  /** Un seul PDF contenant toutes les étiquettes demandées. */
  getLabelsPdf(parcelIds: string[], format: LabelFormat): Promise<Uint8Array>;
  /** Vérifie et lit une notification envoyée par le transporteur (null si invalide). */
  parseWebhook(rawBody: string, headers: Headers): Promise<TrackingUpdate | null>;
}

/** Poids estimé d'un colis : emballage + articles (voiles légers). */
export function estimateWeightKg(itemCount: number) {
  return Math.round((0.1 + 0.15 * itemCount) * 1000) / 1000;
}
