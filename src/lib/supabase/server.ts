import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

/**
 * Client Supabase côté serveur (pages, Server Actions, routes).
 * Il agit AU NOM de la personne connectée : les règles RLS s'appliquent.
 * Toujours en créer un nouveau par requête.
 */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(env.supabaseUrl, env.supabasePublishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Appelé depuis une page (lecture seule) : le proxy rafraîchit la session.
        }
      },
    },
  });
}
