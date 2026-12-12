"use server";

import { z } from "zod";
import { getShippingProvider, type RelayPoint } from "@/lib/shipping";

/** Recherche des points relais Mondial Relay autour d'un code postal. */
export async function searchRelayPointsAction(
  postalCode: string,
  city?: string,
): Promise<{ ok: true; points: RelayPoint[] } | { ok: false; message: string }> {
  const cp = z.string().regex(/^\d{5}$/).safeParse(postalCode.trim());
  if (!cp.success) return { ok: false, message: "Indiquez un code postal à 5 chiffres." };
  const provider = getShippingProvider();
  if (!provider.isConfigured()) return { ok: false, message: "La livraison en point relais n'est pas encore disponible." };
  try {
    const points = await provider.searchRelayPoints(cp.data, city?.trim().slice(0, 80) || undefined);
    return points.length
      ? { ok: true, points }
      : { ok: false, message: "Aucun point relais trouvé près de ce code postal. Essayez une ville voisine." };
  } catch (e) {
    console.error("Recherche de points relais impossible", e);
    return { ok: false, message: "La recherche de points relais a échoué. Réessayez dans un instant." };
  }
}
