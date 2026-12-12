"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { trackingUrlFor } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";

const id = z.uuid();

/** Fait avancer une commande : en préparation, expédiée (avec n° de suivi), livrée. */
export async function updateOrderStatusAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const orderId = id.safeParse(formData.get("order_id"));
  const next = z.enum(["en_preparation", "expediee", "livree"]).safeParse(formData.get("status"));
  if (!orderId.success || !next.success) return { ok: false, message: "Demande invalide." };

  const supabase = await createClient();
  const update: Record<string, unknown> = { status: next.data };
  if (next.data === "expediee") {
    const tracking = String(formData.get("tracking_number") ?? "").trim();
    if (!/^[A-Za-z0-9-]{6,40}$/.test(tracking)) {
      return { ok: false, errors: { tracking_number: "Numéro de suivi non valide (6 à 40 lettres ou chiffres)." } };
    }
    const carrier = String(formData.get("carrier") ?? "colissimo");
    update.tracking_number = tracking;
    update.tracking_url = trackingUrlFor(carrier, tracking);
    update.shipped_at = new Date().toISOString();
  }
  if (next.data === "livree") update.delivered_at = new Date().toISOString();

  const { error } = await supabase.from("orders").update(update).eq("id", orderId.data);
  if (error) return { ok: false, message: "La mise à jour a échoué." };
  // L'email « commande expédiée » sera envoyé ici en phase 7
  revalidatePath(`/admin/commandes/${orderId.data}`);
  revalidatePath("/admin");
  return { ok: true, message: "Statut mis à jour." };
}

/** Remboursement total ou partiel via Stripe. */
export async function refundOrderAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const orderId = id.safeParse(formData.get("order_id"));
  const euros = Number(String(formData.get("amount") ?? "").replace(",", "."));
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 300);
  const restock = formData.get("restock") === "on";
  if (!orderId.success) return { ok: false, message: "Demande invalide." };
  const amount = Math.round(euros * 100);
  if (!Number.isFinite(euros) || amount <= 0) return { ok: false, errors: { amount: "Indiquez un montant valide." } };

  const service = createAdminClient();
  const { data: order } = await service
    .from("orders")
    .select("total_cents, refunded_cents, stripe_payment_intent_id, is_demo")
    .eq("id", orderId.data)
    .single();
  if (!order) return { ok: false, message: "Commande introuvable." };
  if (amount > order.total_cents - order.refunded_cents) {
    return { ok: false, errors: { amount: "Le montant dépasse ce qu'il reste à rembourser." } };
  }

  let stripeRefundId: string | null = null;
  if (order.stripe_payment_intent_id) {
    try {
      const refund = await getStripe().refunds.create(
        { payment_intent: order.stripe_payment_intent_id, amount, metadata: { order_id: orderId.data } },
        // Empêche un double remboursement si le bouton est cliqué deux fois
        { idempotencyKey: `refund-${orderId.data}-${order.refunded_cents}-${amount}` },
      );
      stripeRefundId = refund.id;
    } catch (e) {
      console.error("Remboursement Stripe impossible", e);
      return { ok: false, message: "Stripe a refusé le remboursement. Vérifiez le montant ou réessayez." };
    }
  } else if (!order.is_demo) {
    return { ok: false, message: "Aucun paiement Stripe associé à cette commande." };
  }

  const { error } = await service.rpc("record_refund", {
    p_order: orderId.data,
    p_amount_cents: amount,
    p_reason: reason,
    p_restock: restock,
    p_stripe_refund_id: stripeRefundId,
    p_admin: admin.id,
  });
  if (error) return { ok: false, message: "Remboursé chez Stripe, mais l'enregistrement a échoué : contactez le support." };
  revalidatePath(`/admin/commandes/${orderId.data}`);
  return { ok: true, message: `Remboursement de ${(amount / 100).toFixed(2).replace(".", ",")} € effectué. La cliente le recevra sous 5 à 10 jours.` };
}

/** Note libre dans l'historique. */
export async function addNoteAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const orderId = id.safeParse(formData.get("order_id"));
  const message = String(formData.get("message") ?? "").trim();
  if (!orderId.success || !message) return { ok: false, errors: { message: "Écrivez une note." } };
  const supabase = await createClient();
  const { error } = await supabase.rpc("add_order_note", { p_order: orderId.data, p_message: message });
  if (error) return { ok: false, message: "La note n'a pas pu être ajoutée." };
  revalidatePath(`/admin/commandes/${orderId.data}`);
  return { ok: true, message: "Note ajoutée." };
}
