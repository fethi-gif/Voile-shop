import "server-only";
import { cache } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export type CurrentUser = {
  id: string;
  email: string;
  profile: Profile | null;
};

/**
 * Renvoie la personne connectée (vérifiée côté serveur) ou null.
 * Mis en cache pour la durée d'une requête : on peut l'appeler plusieurs fois.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // La vérification de session lit l'heure (expiration du jeton) : on la fait
  // toujours au moment de la visite, jamais pendant le pré-rendu des pages.
  await io();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", claims.sub)
    .maybeSingle<Profile>();

  return { id: claims.sub, email: (claims.email as string) ?? profile?.email ?? "", profile };
});

/** Comme getCurrentUser, mais redirige vers la connexion si personne n'est connecté. */
export async function requireUser(nextPath = "/compte/profil"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/connexion?suivant=${encodeURIComponent(nextPath)}`);
  return user;
}

/** Réservé aux administratrices. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser("/admin");
  if (user.profile?.role !== "admin") redirect("/");
  return user;
}

/** N'autorise que les chemins internes (évite les redirections vers un autre site). */
export function safeNextPath(value: unknown, fallback = "/compte/profil"): string {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")
    ? value
    : fallback;
}
