import { NextResponse, type NextRequest } from "next/server";
import { getShippingProvider } from "@/lib/shipping";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Notifications du transporteur (Sendcloud) : à chaque changement d'état du colis.
 * Quand le colis est livré, la commande passe automatiquement en « Livrée ».
 * Adresse à renseigner dans Sendcloud : https://<votre-site>/api/webhooks/sendcloud
 */
export async function POST(request: NextRequest) {
  const provider = getShippingProvider();
  if (!provider.isConfigured()) return NextResponse.json({ erreur: "Non configuré" }, { status: 400 });

  const body = await request.text();
  const update = await provider.parseWebhook(body, request.headers);
  if (!update) return NextResponse.json({ erreur: "Signature invalide" }, { status: 401 });
  if (!update.parcelId && !update.trackingNumber) return NextResponse.json({ recu: true }); // test Sendcloud

  const admin = createAdminClient();
  const query = admin.from("orders").select("id, status");
  const { data: order } = update.parcelId
    ? await query.eq("provider_parcel_id", update.parcelId).maybeSingle()
    : await query.eq("tracking_number", update.trackingNumber!).maybeSingle();
  if (!order) return NextResponse.json({ recu: true });

  if (update.delivered && order.status === "expediee") {
    await admin.from("orders").update({ status: "livree", delivered_at: new Date().toISOString() }).eq("id", order.id);
    // La demande d'avis à la cliente sera programmée ici en phase 7
  } else if (update.statusMessage) {
    await admin.from("order_events").insert({ order_id: order.id, type: "expedition", message: `Transporteur : ${update.statusMessage}` });
  }
  return NextResponse.json({ recu: true });
}
