"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { slugify } from "@/lib/validations/product";

const schema = z.object({
  name: z.string().trim().min(1, "Le nom est obligatoire.").max(80),
  description: z.string().trim().max(500).transform((v) => v || null),
  is_visible: z.boolean(),
});

function refresh() {
  updateTag("catalogue");
  revalidatePath("/admin/categories");
}

export async function saveCategoryAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = schema.safeParse({
    name: formData.get("name") ?? "",
    description: formData.get("description") ?? "",
    is_visible: formData.get("is_visible") === "on",
  });
  if (!parsed.success) return { ok: false, errors: { name: parsed.error.issues[0].message } };
  const supabase = await createClient();
  const id = z.uuid().safeParse(formData.get("id"));
  if (id.success) {
    const { error } = await supabase.from("categories").update(parsed.data).eq("id", id.data);
    if (error) return { ok: false, message: "L'enregistrement a échoué." };
  } else {
    const { data: last } = await supabase.from("categories").select("position").order("position", { ascending: false }).limit(1).maybeSingle();
    let slug = slugify(parsed.data.name);
    const { data: same } = await supabase.from("categories").select("slug").like("slug", `${slug}%`);
    if (same?.some((s) => s.slug === slug)) slug = `${slug}-${(same?.length ?? 0) + 1}`;
    const { error } = await supabase.from("categories").insert({ ...parsed.data, slug, position: (last?.position ?? 0) + 1 });
    if (error) return { ok: false, message: "La création a échoué." };
  }
  refresh();
  return { ok: true, message: "Catégorie enregistrée." };
}

export async function moveCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  const dir = formData.get("dir") === "up" ? -1 : 1;
  if (!id.success) return;
  const supabase = await createClient();
  const { data: all } = await supabase.from("categories").select("id, position").order("position");
  if (!all) return;
  const i = all.findIndex((c) => c.id === id.data);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= all.length) return;
  [all[i], all[j]] = [all[j], all[i]];
  for (const [position, c] of all.entries()) await supabase.from("categories").update({ position }).eq("id", c.id);
  refresh();
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const supabase = await createClient();
  // Les produits de cette catégorie restent, simplement « sans catégorie »
  await supabase.from("categories").delete().eq("id", id.data);
  refresh();
}
