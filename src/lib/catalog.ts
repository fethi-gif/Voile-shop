import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Category, Product, Variant } from "./catalog-shared";

export * from "./catalog-shared";

/*
 * Lecture du catalogue public, mise en cache (étiquette « catalogue »).
 * Quand la créatrice modifie un produit depuis l'admin (phase 5), le cache
 * est vidé avec updateTag("catalogue") et le site se met à jour aussitôt.
 */

const PRODUCT_SELECT = `
  id, slug, name, description, material, dimensions, care, price_cents, compare_at_price_cents,
  is_featured, popularity, search_text, created_at,
  category:categories(id, slug, name),
  variants:product_variants(id, color_name, color_hex, color_family, sku, stock, position, is_active),
  images:product_images(id, variant_id, storage_path, alt, position)
`;

type RawProduct = Omit<Product, "variants" | "is_new"> & { variants: (Variant & { is_active: boolean })[] };

const NEW_DAYS = 14;

function normalize(p: RawProduct, now: number): Product {
  return {
    ...p,
    is_new: now - Date.parse(p.created_at) < NEW_DAYS * 24 * 3600 * 1000,
    variants: p.variants.filter((v) => v.is_active).sort((a, b) => a.position - b.position),
    images: [...p.images].sort((a, b) => a.position - b.position),
  };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogue");
  const { data, error } = await createPublicClient()
    .from("categories")
    .select("id, slug, name, description, position")
    .order("position");
  if (error) throw new Error(`Catalogue indisponible : ${error.message}`);
  return data;
}

/** Tous les produits visibles (le catalogue reste petit : on filtre ensuite en mémoire). */
export async function getAllProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogue");
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_visible", true)
    .order("created_at", { ascending: false })
    .returns<RawProduct[]>();
  if (error) throw new Error(`Catalogue indisponible : ${error.message}`);
  // Date.now() est autorisé ici : le résultat est figé dans le cache (au plus quelques heures)
  const now = Date.now();
  return data.map((p) => normalize(p, now));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getAllProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

