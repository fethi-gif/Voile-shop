import { z } from "zod";
import { emailRule, passwordRule } from "./auth";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `${max} caractères maximum.`)
    .transform((v) => (v === "" ? null : v));

/** Téléphone français (06…, 07…, +33…), facultatif. */
const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s.-]/g, ""))
  .refine((v) => v === "" || /^(\+33|0)[1-9]\d{8}$/.test(v), "Numéro de téléphone non valide.")
  .transform((v) => (v === "" ? null : v));

export const profileSchema = z.object({
  first_name: z.string().trim().min(1, "Le prénom est obligatoire.").max(80),
  last_name: z.string().trim().min(1, "Le nom est obligatoire.").max(80),
  phone,
});

export const emailChangeSchema = z.object({ email: emailRule });

export const passwordChangeSchema = z
  .object({ current: z.string().min(1, "Indiquez votre mot de passe actuel."), password: passwordRule, confirm: z.string() })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "Les deux mots de passe ne correspondent pas.",
  });

export const addressSchema = z.object({
  label: optionalText(40),
  first_name: z.string().trim().min(1, "Le prénom est obligatoire.").max(80),
  last_name: z.string().trim().min(1, "Le nom est obligatoire.").max(80),
  line1: z.string().trim().min(1, "L'adresse est obligatoire.").max(120),
  line2: optionalText(120),
  postal_code: z.string().trim().regex(/^\d{5}$/, "Code postal à 5 chiffres."),
  city: z.string().trim().min(1, "La ville est obligatoire.").max(80),
  phone,
  is_default: z.boolean(),
});

export const preferencesSchema = z.object({
  newsletter_opt_in: z.boolean(),
  cart_reminder_opt_in: z.boolean(),
  review_request_opt_in: z.boolean(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Votre nom est obligatoire.").max(100),
  email: emailRule,
  subject: z.string().trim().min(1, "Le sujet est obligatoire.").max(150),
  order_number: optionalText(30),
  message: z.string().trim().min(10, "Votre message est un peu court (10 caractères minimum).").max(5000),
});
