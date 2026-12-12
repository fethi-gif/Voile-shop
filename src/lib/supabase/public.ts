import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

/**
 * Client Supabase « visiteur anonyme », sans cookies.
 * Sert à lire le catalogue public : ses résultats peuvent être mis en cache
 * et partagés entre toutes les visiteuses (pages ultra rapides).
 */
export function createPublicClient() {
  return createClient(env.supabaseUrl, env.supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
