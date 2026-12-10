import type { z } from "zod";
import type { FormState } from "@/lib/types";

/** Transforme les erreurs Zod en { champ: message } pour l'affichage. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

export function invalid(error: z.ZodError, values?: Record<string, string>): FormState {
  return { ok: false, errors: fieldErrors(error), message: "Merci de corriger les champs indiqués.", values };
}

/** Récupère les champs texte (hors mots de passe) pour les réafficher après une erreur. */
export function keep(formData: FormData, names: string[]): Record<string, string> {
  return Object.fromEntries(names.map((n) => [n, text(formData, n)]));
}

/** Lit une case à cocher d'un formulaire HTML. */
export function checkbox(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

export function text(formData: FormData, name: string) {
  const v = formData.get(name);
  return typeof v === "string" ? v : "";
}
