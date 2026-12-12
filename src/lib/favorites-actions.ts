"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/** Identifiants des produits en favoris de la cliente connectée ([] sinon). */
export async function getFavoriteIdsAction(): Promise<string[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("favorites").select("product_id").eq("user_id", user.id);
  return (data ?? []).map((f) => f.product_id as string);
}

/** Ajoute ou retire un favori. Renvoie needLogin si la personne n'est pas connectée. */
export async function toggleFavoriteAction(
  productId: string,
): Promise<{ needLogin: true } | { favorite: boolean }> {
  const id = z.uuid().safeParse(productId);
  const user = await getCurrentUser();
  if (!user) return { needLogin: true };
  if (!id.success) return { favorite: false };

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("favorites")
    .select("product_id")
    .eq("user_id", user.id)
    .eq("product_id", id.data)
    .maybeSingle();

  if (existing) {
    await supabase.from("favorites").delete().eq("user_id", user.id).eq("product_id", id.data);
  } else {
    await supabase.from("favorites").insert({ user_id: user.id, product_id: id.data });
  }
  revalidatePath("/compte/favoris");
  return { favorite: !existing };
}
