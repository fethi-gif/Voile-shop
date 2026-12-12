import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Webhook Stripe : Stripe prévient le site à chaque étape d'un paiement.
 * C'est ICI (et non sur la page de confirmation) que la commande est validée :
 * la cliente peut fermer son navigateur juste après avoir payé.
 *
 * Événements à cocher dans Stripe (Développeurs → Webhooks) :
 *   checkout.session.completed, checkout.session.async_payment_succeeded,
 *   checkout.session.async_payment_failed, checkout.session.expired
 */
export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) {
    return NextResponse.json({ erreur: "Webhook non configuré" }, { status: 400 });
  }

  // 1. Vérification de la signature : on s'assure que le message vient bien de Stripe
  let event: Stripe.Event;
  try {
    const body = await request.text();
    event = getStripe().webhooks.constructEvent(body, signature, secret);
  } catch {
    return NextResponse.json({ erreur: "Signature invalide" }, { status: 400 });
  }

  const admin = createAdminClient();

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;
        // Certains moyens de paiement confirment plus tard : on attend alors async_payment_succeeded
        if (session.payment_status === "unpaid") break;
        const orderId = session.metadata?.order_id;
        if (!orderId) break;
        const paymentIntent =
          typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? "");
        const { error } = await admin.rpc("mark_order_paid", {
          p_order: orderId,
          p_payment_intent: paymentIntent,
          p_amount_cents: session.amount_total ?? 0,
        });
        if (error) throw error;
        // Les emails de confirmation (cliente + créatrice) seront envoyés ici en phase 7.
        break;
      }
      case "checkout.session.async_payment_failed":
      case "checkout.session.expired": {
        const session = event.data.object;
        const orderId = session.metadata?.order_id;
        if (!orderId) break;
        const reason =
          event.type === "checkout.session.expired"
            ? "Paiement non finalisé dans les 30 minutes : stock libéré"
            : "Paiement refusé : stock libéré";
        const { error } = await admin.rpc("release_order_stock", { p_order: orderId, p_reason: reason });
        if (error) throw error;
        break;
      }
      default:
        // Les autres événements ne nous concernent pas
        break;
    }
  } catch (e) {
    console.error(`Webhook Stripe ${event.type} : traitement impossible`, e);
    // Code 500 : Stripe renverra l'événement plus tard (nos fonctions sont idempotentes)
    return NextResponse.json({ erreur: "Traitement impossible" }, { status: 500 });
  }

  return NextResponse.json({ recu: true });
}
