import "server-only";
import { getShippingProvider, estimateWeightKg, type Carrier } from "@/lib/shipping";
import { getShopSettings } from "@/lib/shop-settings";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Crée l'étiquette d'une commande chez le transporteur, puis :
 * enregistre le n° de suivi, passe la commande en « Expédiée ».
 * (L'email « commande expédiée » à la cliente sera ajouté en phase 7.)
 */
export async function createLabelForOrder(orderId: string): Promise<{ ok: true; tracking: string } | { ok: false; message: string }> {
  const provider = getShippingProvider();
  if (!provider.isConfigured()) return { ok: false, message: "Sendcloud n'est pas encore configuré (clés API manquantes)." };

  const admin = createAdminClient();
  const { data: o } = await admin
    .from("orders")
    .select("id, order_number, status, email, customer_first_name, customer_last_name, customer_phone, shipping_method, shipping_address, relay_point, total_cents, provider_parcel_id, order_items(quantity)")
    .eq("id", orderId)
    .single();
  if (!o) return { ok: false, message: "Commande introuvable." };
  if (o.provider_parcel_id) return { ok: false, message: `${o.order_number} : l'étiquette existe déjà.` };
  if (!["payee", "en_preparation"].includes(o.status)) return { ok: false, message: `${o.order_number} : la commande n'est pas à expédier.` };

  const settings = await getShopSettings();
  const from = settings.shipping_address;
  if (!from?.line1 || !from.postal_code || !from.city) {
    return { ok: false, message: "Renseignez d'abord votre adresse d'expédition dans Paramètres." };
  }

  const a = o.shipping_address as Record<string, string | null>;
  const relay = o.relay_point as { id: string } | null;
  const itemCount = (o.order_items as { quantity: number }[]).reduce((n, i) => n + i.quantity, 0);

  try {
    const label = await provider.createLabel({
      orderNumber: o.order_number,
      carrier: o.shipping_method as Carrier,
      relayPointId: relay?.id ?? null,
      weightKg: estimateWeightKg(itemCount),
      orderTotalCents: o.total_cents,
      to: {
        name: `${o.customer_first_name} ${o.customer_last_name}`,
        line1: a.line1 ?? "",
        line2: a.line2,
        postalCode: a.postal_code ?? "",
        city: a.city ?? "",
        countryCode: "FR",
        phone: o.customer_phone,
        email: o.email,
      },
      from: {
        name: settings.legal_name ?? settings.shop_name,
        line1: from.line1,
        postalCode: from.postal_code,
        city: from.city,
        countryCode: "FR",
        email: settings.contact_email,
      },
    });

    await admin
      .from("orders")
      .update({
        status: "expediee",
        tracking_number: label.trackingNumber,
        tracking_url: label.trackingUrl,
        carrier: label.carrier,
        shipping_provider: label.provider,
        provider_shipment_id: label.shipmentId,
        provider_parcel_id: label.parcelId,
        label_created_at: new Date().toISOString(),
        shipped_at: new Date().toISOString(),
      })
      .eq("id", o.id);
    await admin.from("order_events").insert({
      order_id: o.id,
      type: "expedition",
      message: `Étiquette ${label.carrier} créée — suivi ${label.trackingNumber}`,
    });
    return { ok: true, tracking: label.trackingNumber };
  } catch (e) {
    console.error(`Étiquette impossible pour ${o.order_number}`, e);
    const message = e instanceof Error && !e.message.startsWith("Sendcloud a répondu") ? e.message : "Sendcloud a refusé la demande.";
    return { ok: false, message: `${o.order_number} : ${message}` };
  }
}
