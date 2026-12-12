import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/** Client Stripe (clé secrète, côté serveur uniquement). */
export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY manquante : ajoutez-la dans Vercel (voir README, section paiement).");
  client ??= new Stripe(key, { appInfo: { name: "Boutique de voiles" } });
  return client;
}

/** Le paiement est-il configuré ? (sert à afficher un message clair sinon) */
export const isPaymentConfigured = () =>
  Boolean(process.env.STRIPE_SECRET_KEY && process.env.SUPABASE_SECRET_KEY);
