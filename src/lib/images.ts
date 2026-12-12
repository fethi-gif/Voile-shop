import { env } from "@/lib/env";

/**
 * Adresse d'une photo produit :
 *  - « /demo/… » ou « https://… » : utilisée telle quelle ;
 *  - sinon : chemin dans le bucket Supabase « produits ».
 */
export function productImageUrl(path: string) {
  if (path.startsWith("/") || path.startsWith("http")) return path;
  return `${env.supabaseUrl}/storage/v1/object/public/produits/${path}`;
}
