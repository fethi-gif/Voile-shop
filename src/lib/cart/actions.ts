"use server";

import { z } from "zod";
import { getAllProducts } from "@/lib/catalog";

const idsSchema = z.array(z.uuid()).max(50);

/**
 * Renvoie le prix et le stock À JOUR des articles du panier.
 * Appelé à l'ouverture du panier pour corriger un prix modifié ou un article épuisé.
 */
export async function refreshCartAction(variantIds: string[]) {
  const ids = idsSchema.safeParse(variantIds);
  if (!ids.success) return [];
  const products = await getAllProducts();
  return ids.data.map((variantId) => {
    for (const p of products) {
      const v = p.variants.find((x) => x.id === variantId);
      if (v) return { variantId, priceCents: p.price_cents, maxStock: v.stock, available: v.stock > 0 };
    }
    return { variantId, priceCents: 0, maxStock: 0, available: false };
  });
}
