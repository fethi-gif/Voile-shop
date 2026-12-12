import "server-only";
import crypto from "node:crypto";
import { PDFDocument } from "pdf-lib";
import type { CreatedLabel, LabelFormat, LabelRequest, RelayPoint, ShippingProvider, TrackingUpdate } from "./provider";

/*
 * Implémentation Sendcloud (API v3).
 * Documentation : https://sendcloud.dev
 *
 * ⚠️ Mode test (SENDCLOUD_TEST_MODE, activé par défaut) : les étiquettes sont créées
 * avec l'option gratuite « Unstamped letter » de Sendcloud. Rien n'est facturé,
 * mais ces étiquettes ne sont PAS valables pour un vrai envoi.
 */

const API = "https://panel.sendcloud.sc/api/v3";
const CARRIER_CODES = { colissimo: "colissimo", mondial_relay: "mondial_relay" } as const;
/** Statut « Livré » des notifications Sendcloud (API v2, parcel.status.id). */
const DELIVERED_STATUS_ID = 11;

function keys() {
  const pub = process.env.SENDCLOUD_PUBLIC_KEY;
  const secret = process.env.SENDCLOUD_SECRET_KEY;
  if (!pub || !secret) throw new Error("Clés Sendcloud manquantes (SENDCLOUD_PUBLIC_KEY / SENDCLOUD_SECRET_KEY).");
  return { pub, secret };
}

const isTestMode = () => process.env.SENDCLOUD_TEST_MODE !== "false";

async function call<T>(path: string, init: RequestInit = {}, accept = "application/json"): Promise<T> {
  const { pub, secret } = keys();
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Basic ${Buffer.from(`${pub}:${secret}`).toString("base64")}`,
      Accept: accept,
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new SendcloudError(res.status, detail.slice(0, 500));
  }
  return (accept === "application/json" ? res.json() : res.arrayBuffer()) as Promise<T>;
}

export class SendcloudError extends Error {
  constructor(public status: number, public detail: string) {
    super(`Sendcloud a répondu ${status}`);
  }
}

type ShippingOption = { code: string; carrier?: { code: string }; functionalities?: { last_mile?: string } };

/** Trouve l'option d'expédition à utiliser pour un transporteur (ou celle imposée par la configuration). */
async function pickShippingOption(req: LabelRequest): Promise<string> {
  if (isTestMode()) return "sendcloud:letter";
  const forced = req.carrier === "colissimo" ? process.env.SENDCLOUD_OPTION_COLISSIMO : process.env.SENDCLOUD_OPTION_MONDIAL_RELAY;
  if (forced) return forced;

  const body = {
    from_address: { country_code: "FR", postal_code: req.from.postalCode, city: req.from.city },
    to_address: { country_code: "FR", postal_code: req.to.postalCode, city: req.to.city },
    carrier_code: CARRIER_CODES[req.carrier],
    ...(req.relayPointId ? { to_service_point: { id: req.relayPointId } } : { functionalities: { last_mile: "home_delivery" } }),
    parcels: [{ weight: { value: req.weightKg.toFixed(3), unit: "kg" } }],
  };
  const { data } = await call<{ data: ShippingOption[] }>("/shipping-options", { method: "POST", body: JSON.stringify(body) });
  if (!data?.length) {
    throw new Error(
      `Aucune option ${req.carrier === "colissimo" ? "Colissimo" : "Mondial Relay"} active dans Sendcloud : activez ce transporteur dans votre compte Sendcloud.`,
    );
  }
  return data[0].code;
}

function address(a: LabelRequest["to"]) {
  return {
    name: a.name.slice(0, 75),
    address_line_1: a.line1,
    ...(a.line2 ? { address_line_2: a.line2 } : {}),
    postal_code: a.postalCode,
    city: a.city,
    country_code: a.countryCode,
    ...(a.phone ? { phone_number: a.phone.replace(/^0/, "+33") } : {}),
    ...(a.email ? { email: a.email } : {}),
  };
}

type Slot = { start_time: string; end_time: string };
const DAYS: [string, string][] = [
  ["monday", "Lun"], ["tuesday", "Mar"], ["wednesday", "Mer"], ["thursday", "Jeu"],
  ["friday", "Ven"], ["saturday", "Sam"], ["sunday", "Dim"],
];

/** Horaires d'ouverture lisibles : « Lun : 09:00–17:00 ». */
function formatOpening(times: unknown): string[] | null {
  if (!times || typeof times !== "object") return null;
  const t = times as Record<string, Slot[] | null>;
  return DAYS.map(([key, label]) => {
    const slots = t[key];
    return `${label} : ${slots?.length ? slots.map((s) => `${s.start_time}–${s.end_time}`).join(", ") : "fermé"}`;
  });
}

export const sendcloud: ShippingProvider = {
  name: "sendcloud",

  isConfigured: () => Boolean(process.env.SENDCLOUD_PUBLIC_KEY && process.env.SENDCLOUD_SECRET_KEY),

  async searchRelayPoints(postalCode, city) {
    const params = new URLSearchParams({ country_code: "FR", carrier_code: CARRIER_CODES.mondial_relay, address_postal_code: postalCode, limit: "15" });
    if (city) params.set("address_city", city);
    type Raw = {
      id: number | string; name: string; distance?: number | null; is_expired?: boolean;
      carrier: { code: string }; address: { street: string; house_number?: string; postal_code: string; city: string };
      position: { latitude: number; longitude: number }; opening_times?: unknown;
    };
    const { data } = await call<{ data: { results: Raw[] } }>(`/service-points?${params}`);
    return (data?.results ?? [])
      .filter((p) => !p.is_expired)
      .map<RelayPoint>((p) => ({
        id: String(p.id),
        name: p.name,
        street: [p.address.house_number, p.address.street].filter(Boolean).join(" "),
        postalCode: p.address.postal_code,
        city: p.address.city,
        latitude: Number(p.position.latitude),
        longitude: Number(p.position.longitude),
        distanceMeters: p.distance ?? null,
        carrier: p.carrier.code,
        openingTimes: formatOpening(p.opening_times),
      }));
  },

  async createLabel(req): Promise<CreatedLabel> {
    const code = await pickShippingOption(req);
    const body = {
      order_number: req.orderNumber,
      // Empêche de créer deux étiquettes pour la même commande
      external_reference_id: `${req.orderNumber}${isTestMode() ? `-test-${Date.now()}` : ""}`,
      to_address: address(req.to),
      from_address: address(req.from),
      ...(req.relayPointId && !isTestMode() ? { to_service_point: { id: req.relayPointId } } : {}),
      ship_with: { type: "shipping_option_code", properties: { shipping_option_code: code } },
      total_order_price: { currency: "EUR", value: (req.orderTotalCents / 100).toFixed(2) },
      parcels: [{ weight: { value: req.weightKg.toFixed(3), unit: "kg" } }],
    };
    type Resp = {
      data: {
        id: string;
        status?: { code?: string; message?: string };
        carrier?: { code: string };
        parcels: { id: number; tracking_number: string | null; tracking_url: string | null; status?: { code?: string; message?: string } }[];
      };
      errors?: { detail?: string; message?: string }[];
    };
    const res = await call<Resp>("/shipments/announce", { method: "POST", body: JSON.stringify(body) });
    const parcel = res.data?.parcels?.[0];
    if (res.errors?.length || !parcel || parcel.status?.code === "ANNOUNCEMENT_FAILED") {
      const reason = res.errors?.map((e) => e.detail ?? e.message).filter(Boolean).join(" ; ");
      throw new Error(`Le transporteur a refusé l'étiquette${reason ? ` : ${reason}` : ""}.`);
    }
    return {
      provider: "sendcloud",
      shipmentId: String(res.data.id),
      parcelId: String(parcel.id),
      trackingNumber: parcel.tracking_number ?? `SC-${parcel.id}`,
      trackingUrl: parcel.tracking_url,
      carrier: res.data.carrier?.code ?? req.carrier,
    };
  },

  async getLabelsPdf(parcelIds, format: LabelFormat) {
    // Sendcloud accepte 20 colis par appel : au-delà, on fusionne plusieurs PDF
    const merged = await PDFDocument.create();
    for (let i = 0; i < parcelIds.length; i += 20) {
      const chunk = parcelIds.slice(i, i + 20);
      const params = new URLSearchParams({ paper_size: format });
      for (const id of chunk) params.append("parcels", id);
      const bytes = await call<ArrayBuffer>(`/parcel-documents/label?${params}`, {}, "application/pdf");
      const doc = await PDFDocument.load(bytes);
      const pages = await merged.copyPages(doc, doc.getPageIndices());
      for (const page of pages) merged.addPage(page);
    }
    return merged.save();
  },

  async parseWebhook(rawBody, headers): Promise<TrackingUpdate | null> {
    const { secret } = keys();
    const signature = headers.get("sendcloud-signature") ?? "";
    const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    const valid =
      signature.length === expected.length && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
    if (!valid) return null;

    const payload = JSON.parse(rawBody) as {
      action?: string;
      parcel?: { id?: number; tracking_number?: string; status?: { id?: number; message?: string } };
    };
    if (payload.action !== "parcel_status_changed" || !payload.parcel) {
      return { parcelId: null, trackingNumber: null, delivered: false, statusMessage: payload.action ?? "test" };
    }
    return {
      parcelId: payload.parcel.id != null ? String(payload.parcel.id) : null,
      trackingNumber: payload.parcel.tracking_number ?? null,
      delivered: payload.parcel.status?.id === DELIVERED_STATUS_ID,
      statusMessage: payload.parcel.status?.message ?? "",
    };
  },
};

export const sendcloudTestMode = isTestMode;
