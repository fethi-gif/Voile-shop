import { z } from "zod";

/** Prix saisi en euros (« 14,90 ») → centimes. */
const euros = (label: string) =>
  z
    .string()
    .trim()
    .transform((v) => v.replace(",", "."))
    .refine((v) => /^\d+(\.\d{1,2})?$/.test(v), `${label} : indiquez un montant (ex. 14,90).`)
    .transform((v) => Math.round(Number(v) * 100));

export const variantSchema = z.object({
  id: z.uuid().optional(),
  color_name: z.string().trim().min(1, "Nom du coloris obligatoire.").max(60),
  color_hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Couleur non valide."),
  color_family: z.enum(["beige", "blanc", "noir", "gris", "marron", "rose", "rouge", "bordeaux", "orange", "jaune", "vert", "bleu", "violet", "dore"]),
  sku: z.string().trim().min(1, "Référence (SKU) obligatoire.").max(60),
  stock: z.coerce.number().int().min(0, "Stock négatif impossible.").max(100000),
  low_stock_threshold: z.coerce.number().int().min(0).max(1000),
  is_active: z.boolean(),
});

export const productSchema = z
  .object({
    name: z.string().trim().min(1, "Le nom est obligatoire.").max(120),
    description: z.string().trim().max(5000),
    category_id: z.union([z.uuid(), z.literal("")]).transform((v) => v || null),
    material: z.string().trim().max(200).transform((v) => v || null),
    dimensions: z.string().trim().max(120).transform((v) => v || null),
    care: z.string().trim().max(1000).transform((v) => v || null),
    price_cents: euros("Prix"),
    compare_at_price_cents: z
      .string()
      .trim()
      .transform((v) => v.replace(",", "."))
      .refine((v) => v === "" || /^\d+(\.\d{1,2})?$/.test(v), "Prix barré : indiquez un montant ou laissez vide.")
      .transform((v) => (v === "" ? null : Math.round(Number(v) * 100))),
    is_visible: z.boolean(),
    is_featured: z.boolean(),
    variants: z.array(variantSchema).min(1, "Ajoutez au moins un coloris."),
  })
  .refine((p) => p.compare_at_price_cents == null || p.compare_at_price_cents > p.price_cents, {
    path: ["compare_at_price_cents"],
    message: "Le prix barré doit être supérieur au prix de vente.",
  })
  .refine((p) => p.price_cents > 0, { path: ["price_cents"], message: "Le prix doit être supérieur à 0." })
  .refine((p) => new Set(p.variants.map((v) => v.sku.toUpperCase())).size === p.variants.length, {
    path: ["variants"],
    message: "Chaque coloris doit avoir une référence (SKU) différente.",
  });

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80) || "produit";
}
