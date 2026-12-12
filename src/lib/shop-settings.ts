import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export type ShopSettings = {
  shop_name: string;
  contact_email: string | null;
  legal_name: string | null;
  siret: string | null;
  vat_mode: "franchise" | "assujetti";
  shipping_address: Record<string, string> | null;
  free_shipping_threshold_cents: number;
  colissimo_price_cents: number;
  mondial_relay_price_cents: number;
};

/** Réglages de la boutique (frais de port, infos légales…), modifiables dans l'admin. */
export async function getShopSettings(): Promise<ShopSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("reglages");
  const { data, error } = await createPublicClient().from("shop_settings").select("*").eq("id", 1).single();
  if (error) throw new Error(`Réglages indisponibles : ${error.message}`);
  return data as ShopSettings;
}
