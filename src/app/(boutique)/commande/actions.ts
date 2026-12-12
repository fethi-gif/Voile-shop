"use server";

import { siteConfig } from "@/config/site";
import { getCurrentUser } from "@/lib/auth";
import { fieldErrors } from "@/lib/forms";
import { computeTotals } from "@/lib/pricing";
import { getShopSettings } from "@/lib/shop-settings";
import { getStripe, isPaymentConfigured } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getShippingProvider } from "@/lib/shipping";
import { checkoutSchemaWithRelay as checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout";

export type CheckoutResult =
  | { ok: true; url: string }
  | { ok: false; message: string; errors?: Record<string, string>; unavailable?: string[] };

const RESERVATION_MINUTES = 30; // minimum imposé par Stripe
/** Étiquette visible dans le tableau de bord Stripe pour repérer les paiements de la boutique. */
const INTEGRATION_ID = "boutique-voiles-checkout-qhzmtwkd";

type VariantRow = {
  id: string;
  color_name: string;
  sku: string;
  stock: number;
  is_active: boolean;
  product: { id: string; name: string; price_cents: number; is_visible: boolean } | null;
};

/**
 * Crée la commande puis la session de paiement Stripe.
 * Sécurité : les prix, les frais de port et le stock sont recalculés ICI,
 * à partir de la base de données ; rien n'est repris du navigateur à part
 * la liste des articles et leurs quantités.
 */
export async function startCheckoutAction(input: CheckoutInput): Promise<CheckoutResult> {
  if (!isPaymentConfigured()) {
    return { ok: false, message: "Le paiement en ligne n'est pas encore activé sur la boutique. Merci de réessayer bientôt." };
  }
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Merci de corriger les champs indiqués.", errors: fieldErrors(parsed.error) };
  }
  const data = parsed.data;
  if (data.shipping_method === "mondial_relay" && !getShippingProvider().isConfigured()) {
    return { ok: false, message: "La livraison en point relais n'est pas encore disponible : choisissez Colissimo." };
  }

  // Regroupe les éventuels doublons
  const quantities = new Map<string, number>();
  for (const l of data.lines) quantities.set(l.variantId, Math.min(10, (quantities.get(l.variantId) ?? 0) + l.quantity));

  const admin = createAdminClient();
  const { data: variants, error: variantsError } = await admin
    .from("product_variants")
    .select("id, color_name, sku, stock, is_active, product:products(id, name, price_cents, is_visible)")
    .in("id", [...quantities.keys()])
    .returns<VariantRow[]>();
  if (variantsError) return { ok: false, message: "Une erreur est survenue. Merci de réessayer." };

  // Vérification du stock et de la disponibilité
  const unavailable: string[] = [];
  const items = [...quantities.entries()].map(([variantId, quantity]) => {
    const v = variants.find((x) => x.id === variantId);
    if (!v || !v.product || !v.is_active || !v.product.is_visible || v.stock < quantity) {
      unavailable.push(variantId);
    }
    return { variant: v, quantity };
  });
  if (unavailable.length) {
    return {
      ok: false,
      unavailable,
      message: "Certains articles ne sont plus disponibles dans la quantité demandée. Votre panier a été mis à jour.",
    };
  }

  const settings = await getShopSettings();
  const lines = items.map(({ variant, quantity }) => ({ unitPriceCents: variant!.product!.price_cents, quantity }));
  const totals = computeTotals(lines, data.shipping_method, settings);
  const user = await getCurrentUser();

  const shippingAddress = {
    first_name: data.first_name,
    last_name: data.last_name,
    line1: data.line1,
    line2: data.line2,
    postal_code: data.postal_code,
    city: data.city,
    country: "FR",
    phone: data.phone,
  };

  // 1. Création de la commande (en attente de paiement)
  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      user_id: user?.id ?? null,
      email: data.email,
      customer_first_name: data.first_name,
      customer_last_name: data.last_name,
      customer_phone: data.phone,
      shipping_method: data.shipping_method,
      shipping_address: shippingAddress,
      relay_point: data.shipping_method === "mondial_relay" ? data.relay_point : null,
      subtotal_cents: totals.subtotal,
      discount_cents: totals.discount,
      shipping_cents: totals.shipping,
      total_cents: totals.total,
      cart_reminder_consent: data.cart_reminder_consent,
    })
    .select("id, order_number")
    .single();
  if (orderError || !order) return { ok: false, message: "Une erreur est survenue. Merci de réessayer." };

  const { error: itemsError } = await admin.from("order_items").insert(
    items.map(({ variant, quantity }) => ({
      order_id: order.id,
      product_id: variant!.product!.id,
      variant_id: variant!.id,
      product_name: variant!.product!.name,
      color_name: variant!.color_name,
      sku: variant!.sku,
      unit_price_cents: variant!.product!.price_cents,
      quantity,
      line_total_cents: variant!.product!.price_cents * quantity,
    })),
  );
  if (itemsError) {
    await admin.from("orders").delete().eq("id", order.id);
    return { ok: false, message: "Une erreur est survenue. Merci de réessayer." };
  }

  // 2. Réservation du stock (libérée automatiquement si le paiement n'aboutit pas)
  const { error: reserveError } = await admin.rpc("reserve_order_stock", { p_order: order.id });
  if (reserveError) {
    await admin.from("orders").delete().eq("id", order.id);
    return {
      ok: false,
      message: "Un article vient d'être acheté par quelqu'un d'autre. Votre panier a été mis à jour.",
      unavailable: items.map((i) => i.variant!.id),
    };
  }

  // 3. Session de paiement Stripe
  try {
    const stripe = getStripe();
    const shippingLabel = data.shipping_method === "colissimo" ? "Colissimo — à domicile" : "Mondial Relay — point relais";
    // Pas de payment_method_types : Stripe affiche automatiquement les moyens de paiement
    // activés dans le tableau de bord (carte, Apple Pay, Google Pay…).
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      integration_identifier: INTEGRATION_ID,
      locale: "fr",
      customer_email: data.email,
      client_reference_id: order.id,
      metadata: { order_id: order.id, order_number: order.order_number },
      payment_intent_data: { metadata: { order_id: order.id, order_number: order.order_number } },
      line_items: items.map(({ variant, quantity }) => ({
        quantity,
        price_data: {
          currency: "eur",
          unit_amount: variant!.product!.price_cents,
          product_data: { name: `${variant!.product!.name} — ${variant!.color_name}` },
        },
      })),
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: shippingLabel,
            fixed_amount: { amount: totals.shipping, currency: "eur" },
          },
        },
      ],
      expires_at: Math.floor(Date.now() / 1000) + RESERVATION_MINUTES * 60 + 60,
      success_url: `${siteConfig.url}/commande/confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteConfig.url}/commande?annule=1`,
    });

    await admin.from("orders").update({ stripe_checkout_session_id: session.id }).eq("id", order.id);

    // Adresse enregistrée dans le compte si demandé
    if (user && data.save_address) {
      const supabase = await createClient();
      await supabase.from("addresses").insert({
        user_id: user.id,
        first_name: data.first_name,
        last_name: data.last_name,
        line1: data.line1,
        line2: data.line2,
        postal_code: data.postal_code,
        city: data.city,
        phone: data.phone,
      });
    }

    if (!session.url) throw new Error("Session Stripe sans URL");
    return { ok: true, url: session.url };
  } catch (e) {
    console.error("Création de la session Stripe impossible", e);
    await admin.rpc("release_order_stock", { p_order: order.id, p_reason: "Erreur à l'ouverture du paiement" });
    return { ok: false, message: "Le paiement n'a pas pu être ouvert. Merci de réessayer dans un instant." };
  }
}
