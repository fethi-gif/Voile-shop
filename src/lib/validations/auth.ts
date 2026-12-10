import { z } from "zod";

/** Règles de validation des formulaires (vérifiées côté serveur). */

const email = z
  .string({ error: "L'email est obligatoire." })
  .trim()
  .toLowerCase()
  .min(1, "L'email est obligatoire.")
  .max(254)
  .pipe(z.email({ error: "Cet email ne semble pas valide." }));

export const passwordRule = z
  .string()
  .min(8, "8 caractères minimum.")
  .max(72, "72 caractères maximum.")
  .regex(/[A-Za-z]/, "Au moins une lettre.")
  .regex(/[0-9]/, "Au moins un chiffre.");

const name = (label: string) =>
  z.string().trim().min(1, `${label} est obligatoire.`).max(80, "80 caractères maximum.");

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Le mot de passe est obligatoire."),
});

export const magicLinkSchema = z.object({ email });

export const signUpSchema = z.object({
  first_name: name("Le prénom"),
  last_name: name("Le nom"),
  email,
  password: passwordRule,
  newsletter: z.boolean(),
  accept_terms: z.literal(true, { error: "Merci d'accepter les conditions pour continuer." }),
});

export const forgotPasswordSchema = z.object({ email });

export const newPasswordSchema = z
  .object({ password: passwordRule, confirm: z.string() })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "Les deux mots de passe ne correspondent pas.",
  });

export { email as emailRule };
