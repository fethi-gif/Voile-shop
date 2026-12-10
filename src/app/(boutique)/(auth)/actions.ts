"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { siteConfig } from "@/config/site";
import { safeNextPath } from "@/lib/auth";
import { authErrorMessage } from "@/lib/auth-errors";
import { checkbox, invalid, keep, text } from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import {
  forgotPasswordSchema,
  magicLinkSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/validations/auth";

/** Lien de retour après un clic dans un email (confirmation, lien magique…). */
function callbackUrl(next: string) {
  return `${siteConfig.url}/auth/callback?suivant=${encodeURIComponent(next)}`;
}

/** Connexion par email + mot de passe. */
export async function signInAction(_: FormState, formData: FormData): Promise<FormState> {
  const values = keep(formData, ["email"]);
  const parsed = signInSchema.safeParse({ email: text(formData, "email"), password: text(formData, "password") });
  if (!parsed.success) return invalid(parsed.error, values);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, message: authErrorMessage(error), values };

  revalidatePath("/", "layout"); // met à jour le header (menu du compte)
  redirect(safeNextPath(formData.get("suivant")));
}

/** Connexion sans mot de passe : envoi d'un lien magique par email. */
export async function magicLinkAction(_: FormState, formData: FormData): Promise<FormState> {
  const values = keep(formData, ["email"]);
  const parsed = magicLinkSchema.safeParse({ email: text(formData, "email") });
  if (!parsed.success) return invalid(parsed.error, values);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: callbackUrl(safeNextPath(formData.get("suivant"))),
      shouldCreateUser: false, // le lien magique sert à se connecter, pas à s'inscrire
    },
  });
  // Message identique que le compte existe ou non (pour ne pas révéler qui est inscrit),
  // sauf en cas de limite d'envoi atteinte.
  if (error?.code?.startsWith("over_")) return { ok: false, message: authErrorMessage(error), values };
  return {
    ok: true,
    message: "Si un compte existe avec cet email, vous allez recevoir un lien de connexion. Pensez à vérifier vos courriers indésirables.",
  };
}

/** Connexion avec Google. */
export async function googleSignInAction(formData: FormData) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callbackUrl(safeNextPath(formData.get("suivant"))) },
  });
  if (error || !data.url) redirect("/connexion?erreur=google");
  redirect(data.url);
}

/** Création de compte. */
export async function signUpAction(_: FormState, formData: FormData): Promise<FormState> {
  const values = keep(formData, ["first_name", "last_name", "email"]);
  const parsed = signUpSchema.safeParse({
    first_name: text(formData, "first_name"),
    last_name: text(formData, "last_name"),
    email: text(formData, "email"),
    password: text(formData, "password"),
    newsletter: checkbox(formData, "newsletter"),
    accept_terms: checkbox(formData, "accept_terms"),
  });
  if (!parsed.success) return invalid(parsed.error, values);

  const { first_name, last_name, email, password, newsletter } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: callbackUrl("/compte/profil?bienvenue=1"),
      data: { first_name, last_name, newsletter_opt_in: newsletter },
    },
  });
  if (error) return { ok: false, message: authErrorMessage(error), values };

  // Si la confirmation par email est désactivée dans Supabase, la session est ouverte tout de suite
  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/compte/profil?bienvenue=1");
  }
  return {
    ok: true,
    message: `Presque fini ! Nous venons d'envoyer un email à ${email}. Cliquez sur le lien qu'il contient pour activer votre compte.`,
  };
}

/** Mot de passe oublié : envoi d'un lien de réinitialisation. */
export async function forgotPasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  const values = keep(formData, ["email"]);
  const parsed = forgotPasswordSchema.safeParse({ email: text(formData, "email") });
  if (!parsed.success) return invalid(parsed.error, values);

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: callbackUrl("/compte/nouveau-mot-de-passe"),
  });
  if (error?.code?.startsWith("over_")) return { ok: false, message: authErrorMessage(error), values };
  return {
    ok: true,
    message: "Si un compte existe avec cet email, vous allez recevoir un lien pour choisir un nouveau mot de passe.",
  };
}

/** Déconnexion. */
export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
