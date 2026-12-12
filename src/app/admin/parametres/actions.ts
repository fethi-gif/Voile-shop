"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { fieldErrors, text } from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { emailRule } from "@/lib/validations/auth";

const cents = (label: string) =>
  z
    .string()
    .trim()
    .transform((v) => v.replace(",", "."))
    .refine((v) => /^\d+(\.\d{1,2})?$/.test(v), `${label} : montant non valide.`)
    .transform((v) => Math.round(Number(v) * 100));

const settingsSchema = z.object({
  shop_name: z.string().trim().min(1, "Le nom est obligatoire.").max(80),
  contact_email: z.union([emailRule, z.literal("")]).transform((v) => v || null),
  legal_name: z.string().trim().max(120).transform((v) => v || null),
  siret: z
    .string()
    .trim()
    .transform((v) => v.replace(/\s/g, ""))
    .refine((v) => v === "" || /^\d{14}$/.test(v), "Le SIRET comporte 14 chiffres.")
    .transform((v) => v || null),
  vat_mode: z.enum(["franchise", "assujetti"]),
  line1: z.string().trim().max(120),
  postal_code: z.string().trim().refine((v) => v === "" || /^\d{5}$/.test(v), "Code postal à 5 chiffres."),
  city: z.string().trim().max(80),
  free_shipping_threshold_cents: cents("Seuil de livraison offerte"),
  colissimo_price_cents: cents("Tarif Colissimo"),
  mondial_relay_price_cents: cents("Tarif Mondial Relay"),
});

export async function saveSettingsAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const keys = Object.keys(settingsSchema.shape);
  const parsed = settingsSchema.safeParse(Object.fromEntries(keys.map((k) => [k, text(formData, k)])));
  if (!parsed.success) return { ok: false, message: "Merci de corriger les champs indiqués.", errors: fieldErrors(parsed.error) };
  const { line1, postal_code, city, ...rest } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase
    .from("shop_settings")
    .update({ ...rest, shipping_address: line1 || city ? { line1, postal_code, city } : null })
    .eq("id", 1);
  if (error) return { ok: false, message: "L'enregistrement a échoué." };
  updateTag("reglages");
  revalidatePath("/admin/parametres");
  return { ok: true, message: "Réglages enregistrés. La boutique et les factures sont à jour." };
}

export async function setAdminAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const email = emailRule.safeParse(text(formData, "email"));
  const makeAdmin = formData.get("admin") === "1";
  if (!email.success) return { ok: false, errors: { email: "Email non valide." } };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("set_admin_role", { p_email: email.data, p_admin: makeAdmin });
  if (error) return { ok: false, message: error.message.includes("propre") ? "Vous ne pouvez pas retirer votre propre accès." : "L'opération a échoué." };
  if (!data) return { ok: false, errors: { email: "Aucun compte avec cet email : la personne doit d'abord créer un compte sur le site." } };
  revalidatePath("/admin/parametres");
  return { ok: true, message: makeAdmin ? `${email.data} a maintenant accès à l'espace créatrice.` : `Accès retiré pour ${email.data}.` };
}
