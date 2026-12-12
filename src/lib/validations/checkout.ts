import { z } from "zod";
import { emailRule } from "./auth";

const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s.-]/g, ""))
  .refine((v) => /^(\+33|0)[1-9]\d{8}$/.test(v), "Numéro de téléphone non valide (utile au transporteur).");

export const checkoutSchema = z.object({
  email: emailRule,
  first_name: z.string().trim().min(1, "Le prénom est obligatoire.").max(80),
  last_name: z.string().trim().min(1, "Le nom est obligatoire.").max(80),
  phone,
  line1: z.string().trim().min(1, "L'adresse est obligatoire.").max(120),
  line2: z.string().trim().max(120).transform((v) => v || null),
  postal_code: z.string().trim().regex(/^\d{5}$/, "Code postal à 5 chiffres."),
  city: z.string().trim().min(1, "La ville est obligatoire.").max(80),
  shipping_method: z.enum(["colissimo", "mondial_relay"]),
  relay_point: z
    .object({
      id: z.string().min(1).max(40),
      name: z.string().max(120),
      street: z.string().max(160),
      postalCode: z.string().regex(/^\d{5}$/),
      city: z.string().max(80),
    })
    .nullable(),
  cart_reminder_consent: z.boolean(),
  accept_terms: z.literal(true, { error: "Merci d'accepter les conditions générales de vente." }),
  save_address: z.boolean(),
  lines: z
    .array(z.object({ variantId: z.uuid(), quantity: z.number().int().min(1).max(10) }))
    .min(1, "Votre panier est vide.")
    .max(50),
});

export const checkoutSchemaWithRelay = checkoutSchema.refine((d) => d.shipping_method !== "mondial_relay" || d.relay_point, {
  path: ["relay_point"],
  message: "Choisissez un point relais.",
});

export type CheckoutInput = z.input<typeof checkoutSchema>;
