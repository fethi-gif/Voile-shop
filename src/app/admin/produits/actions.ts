"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { fieldErrors } from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { productSchema, slugify } from "@/lib/validations/product";

/** Vide le cache du catalogue : la boutique affiche aussitôt les changements. */
function refreshCatalogue() {
  updateTag("catalogue");
  revalidatePath("/admin/produits");
}

/** Création ou modification d'un produit et de ses coloris. */
export async function saveProductAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  let variants: unknown = [];
  try {
    variants = JSON.parse(String(formData.get("variants") ?? "[]"));
  } catch {
    return { ok: false, message: "Coloris illisibles, rechargez la page." };
  }
  const parsed = productSchema.safeParse({
    name: formData.get("name") ?? "",
    description: formData.get("description") ?? "",
    category_id: formData.get("category_id") ?? "",
    material: formData.get("material") ?? "",
    dimensions: formData.get("dimensions") ?? "",
    care: formData.get("care") ?? "",
    price_cents: formData.get("price") ?? "",
    compare_at_price_cents: formData.get("compare_price") ?? "",
    is_visible: formData.get("is_visible") === "on",
    is_featured: formData.get("is_featured") === "on",
    variants,
  });
  if (!parsed.success) {
    const errors = fieldErrors(parsed.error);
    const variantIssue = parsed.error.issues.find((i) => i.path[0] === "variants");
    if (variantIssue) errors.variants = variantIssue.message;
    if (errors.price_cents) errors.price = errors.price_cents;
    if (errors.compare_at_price_cents) errors.compare_price = errors.compare_at_price_cents;
    return { ok: false, message: "Merci de corriger les champs indiqués.", errors };
  }

  const { variants: vs, ...product } = parsed.data;
  const supabase = await createClient();
  const existingId = z.uuid().safeParse(formData.get("id"));
  let productId: string;

  if (existingId.success) {
    productId = existingId.data;
    const { error } = await supabase.from("products").update(product).eq("id", productId);
    if (error) return { ok: false, message: "L'enregistrement a échoué." };
  } else {
    // Adresse de la fiche (slug) unique, tirée du nom
    const base = slugify(product.name);
    const { data: taken } = await supabase.from("products").select("slug").like("slug", `${base}%`);
    const slugs = new Set((taken ?? []).map((t) => t.slug));
    let slug = base;
    for (let n = 2; slugs.has(slug); n++) slug = `${base}-${n}`;
    const { data, error } = await supabase.from("products").insert({ ...product, slug }).select("id").single();
    if (error || !data) return { ok: false, message: "La création a échoué." };
    productId = data.id;
  }

  // Coloris : mise à jour, ajout, suppression
  const { data: current } = await supabase.from("product_variants").select("id").eq("product_id", productId);
  const keep = new Set(vs.filter((v) => v.id).map((v) => v.id));
  const toDelete = (current ?? []).map((v) => v.id).filter((id) => !keep.has(id));
  if (toDelete.length) await supabase.from("product_variants").delete().in("id", toDelete);

  for (const [position, v] of vs.entries()) {
    const row = { ...v, sku: v.sku.toUpperCase(), position, product_id: productId };
    const { error } = v.id
      ? await supabase.from("product_variants").update(row).eq("id", v.id).eq("product_id", productId)
      : await supabase.from("product_variants").insert(row);
    if (error) {
      return {
        ok: false,
        message: error.code === "23505" ? `La référence ${row.sku} est déjà utilisée par un autre produit.` : "Un coloris n'a pas pu être enregistré.",
      };
    }
  }

  refreshCatalogue();
  if (!existingId.success) redirect(`/admin/produits/${productId}?cree=1`);
  return { ok: true, message: "Produit enregistré. La boutique est à jour." };
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const supabase = await createClient();
  const { data: images } = await supabase.from("product_images").select("storage_path").eq("product_id", id.data);
  const stored = (images ?? []).map((i) => i.storage_path).filter((p) => !p.startsWith("/") && !p.startsWith("http"));
  if (stored.length) await supabase.storage.from("produits").remove(stored);
  // Les commandes passées gardent une copie du nom et du prix : rien n'est perdu
  await supabase.from("products").delete().eq("id", id.data);
  refreshCatalogue();
  redirect("/admin/produits");
}

/** Enregistre une photo qui vient d'être envoyée dans le stockage. */
export async function addImageAction(productId: string, storagePath: string) {
  await requireAdmin();
  if (!z.uuid().safeParse(productId).success || !storagePath.startsWith(`${productId}/`)) return { ok: false };
  const supabase = await createClient();
  const { data: last } = await supabase
    .from("product_images")
    .select("position")
    .eq("product_id", productId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data: product } = await supabase.from("products").select("name").eq("id", productId).single();
  const { data, error } = await supabase
    .from("product_images")
    .insert({ product_id: productId, storage_path: storagePath, alt: product?.name ?? "", position: (last?.position ?? -1) + 1 })
    .select("id, storage_path, alt, position, variant_id")
    .single();
  if (error) return { ok: false };
  refreshCatalogue();
  return { ok: true, image: data };
}

const imagesSchema = z.array(
  z.object({ id: z.uuid(), alt: z.string().max(200), variant_id: z.uuid().nullable() }),
);

/** Ordre, texte alternatif et coloris associé de chaque photo. */
export async function saveImagesAction(productId: string, images: unknown) {
  await requireAdmin();
  const parsed = imagesSchema.safeParse(images);
  if (!z.uuid().safeParse(productId).success || !parsed.success) return { ok: false };
  const supabase = await createClient();
  for (const [position, img] of parsed.data.entries()) {
    await supabase
      .from("product_images")
      .update({ position, alt: img.alt, variant_id: img.variant_id })
      .eq("id", img.id)
      .eq("product_id", productId);
  }
  refreshCatalogue();
  return { ok: true };
}

export async function deleteImageAction(imageId: string) {
  await requireAdmin();
  if (!z.uuid().safeParse(imageId).success) return { ok: false };
  const supabase = await createClient();
  const { data: img } = await supabase.from("product_images").select("storage_path").eq("id", imageId).single();
  if (img && !img.storage_path.startsWith("/") && !img.storage_path.startsWith("http")) {
    await supabase.storage.from("produits").remove([img.storage_path]);
  }
  await supabase.from("product_images").delete().eq("id", imageId);
  refreshCatalogue();
  return { ok: true };
}
