"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import { requireUser } from "@/lib/auth";
import { authErrorMessage } from "@/lib/auth-errors";
import { checkbox, invalid, text } from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import {
  addressSchema,
  emailChangeSchema,
  passwordChangeSchema,
  preferencesSchema,
  profileSchema,
} from "@/lib/validations/account";
import { newPasswordSchema } from "@/lib/validations/auth";

/*
 * Toutes ces actions revérifient l'identité côté serveur (requireUser),
 * et la base de données n'autorise de toute façon que les données de la cliente (RLS).
 */

const GENERIC_ERROR: FormState = { ok: false, message: "Une erreur est survenue. Merci de réessayer." };

// ── Profil ───────────────────────────────────────────────────────────

export async function updateProfileAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/compte/profil");
  const parsed = profileSchema.safeParse({
    first_name: text(formData, "first_name"),
    last_name: text(formData, "last_name"),
    phone: text(formData, "phone"),
  });
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", user.id);
  if (error) return GENERIC_ERROR;
  revalidatePath("/", "layout");
  return { ok: true, message: "Vos informations ont été enregistrées." };
}

export async function changeEmailAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/compte/profil");
  const parsed = emailChangeSchema.safeParse({ email: text(formData, "email") });
  if (!parsed.success) return invalid(parsed.error);
  if (parsed.data.email === user.email) return { ok: false, errors: { email: "C'est déjà votre email actuel." } };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser(
    { email: parsed.data.email },
    { emailRedirectTo: `${siteConfig.url}/auth/callback?suivant=/compte/profil` },
  );
  if (error) return { ok: false, message: authErrorMessage(error) };
  return {
    ok: true,
    message: `Un email de confirmation a été envoyé à ${parsed.data.email}. Le changement sera effectif après avoir cliqué sur le lien.`,
  };
}

export async function changePasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/compte/profil");
  const parsed = passwordChangeSchema.safeParse({
    current: text(formData, "current"),
    password: text(formData, "password"),
    confirm: text(formData, "confirm"),
  });
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await createClient();
  // Sécurité : on vérifie d'abord le mot de passe actuel
  const check = await supabase.auth.signInWithPassword({ email: user.email, password: parsed.data.current });
  if (check.error) {
    return {
      ok: false,
      errors: {
        current:
          "Mot de passe actuel incorrect. Si vous vous connectez avec Google ou un lien par email, utilisez « Mot de passe oublié » pour en créer un.",
      },
    };
  }
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, message: authErrorMessage(error) };
  return { ok: true, message: "Votre mot de passe a été modifié." };
}

/** Après un clic sur « mot de passe oublié » : choix du nouveau mot de passe. */
export async function setNewPasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireUser("/compte/nouveau-mot-de-passe");
  const parsed = newPasswordSchema.safeParse({
    password: text(formData, "password"),
    confirm: text(formData, "confirm"),
  });
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, message: authErrorMessage(error) };
  redirect("/compte/profil?mdp=1");
}

// ── Adresses ─────────────────────────────────────────────────────────

const idSchema = z.uuid();

export async function saveAddressAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/compte/adresses");
  const parsed = addressSchema.safeParse({
    label: text(formData, "label"),
    first_name: text(formData, "first_name"),
    last_name: text(formData, "last_name"),
    line1: text(formData, "line1"),
    line2: text(formData, "line2"),
    postal_code: text(formData, "postal_code"),
    city: text(formData, "city"),
    phone: text(formData, "phone"),
    is_default: checkbox(formData, "is_default"),
  });
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await createClient();
  const id = text(formData, "id");
  const { error } = id
    ? idSchema.safeParse(id).success
      ? await supabase.from("addresses").update(parsed.data).eq("id", id).eq("user_id", user.id)
      : { error: true }
    : await supabase.from("addresses").insert({ ...parsed.data, user_id: user.id });
  if (error) return GENERIC_ERROR;

  revalidatePath("/compte/adresses");
  return { ok: true, message: id ? "Adresse modifiée." : "Adresse ajoutée." };
}

export async function deleteAddressAction(formData: FormData) {
  const user = await requireUser("/compte/adresses");
  const id = idSchema.safeParse(text(formData, "id"));
  if (!id.success) return;
  const supabase = await createClient();
  await supabase.from("addresses").delete().eq("id", id.data).eq("user_id", user.id);
  revalidatePath("/compte/adresses");
}

export async function setDefaultAddressAction(formData: FormData) {
  const user = await requireUser("/compte/adresses");
  const id = idSchema.safeParse(text(formData, "id"));
  if (!id.success) return;
  const supabase = await createClient();
  await supabase.from("addresses").update({ is_default: true }).eq("id", id.data).eq("user_id", user.id);
  revalidatePath("/compte/adresses");
}

// ── Favoris ──────────────────────────────────────────────────────────

export async function removeFavoriteAction(formData: FormData) {
  const user = await requireUser("/compte/favoris");
  const id = idSchema.safeParse(text(formData, "product_id"));
  if (!id.success) return;
  const supabase = await createClient();
  await supabase.from("favorites").delete().eq("user_id", user.id).eq("product_id", id.data);
  revalidatePath("/compte/favoris");
}

// ── Paramètres ───────────────────────────────────────────────────────

export async function updatePreferencesAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/compte/parametres");
  const parsed = preferencesSchema.safeParse({
    newsletter_opt_in: checkbox(formData, "newsletter_opt_in"),
    cart_reminder_opt_in: checkbox(formData, "cart_reminder_opt_in"),
    review_request_opt_in: checkbox(formData, "review_request_opt_in"),
  });
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", user.id);
  if (error) return GENERIC_ERROR;
  revalidatePath("/compte/parametres");
  return { ok: true, message: "Vos préférences ont été enregistrées." };
}

/** Suppression définitive du compte (RGPD). */
export async function deleteAccountAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireUser("/compte/parametres");
  if (text(formData, "confirmation").trim().toUpperCase() !== "SUPPRIMER") {
    return { ok: false, errors: { confirmation: "Tapez SUPPRIMER pour confirmer." } };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return GENERIC_ERROR;
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
