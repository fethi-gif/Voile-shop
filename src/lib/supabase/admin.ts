import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

/**
 * Client Supabase « serveur de confiance », avec la clé SECRÈTE.
 * ⚠️ Il ignore les règles RLS : à n'utiliser QUE côté serveur, pour des
 * opérations que la cliente ne doit pas pouvoir faire elle-même
 * (créer une commande, valider un paiement, réserver du stock…).
 */
export function createAdminClient() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) {
    throw new Error("SUPABASE_SECRET_KEY manquante : ajoutez-la dans Vercel (voir README, section paiement).");
  }
  return createClient(env.supabaseUrl, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
