/*
 * Types et fonctions du catalogue utilisables partout (serveur ET navigateur).
 * Les lectures en base sont dans catalog.ts (serveur uniquement).
 */

export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  position: number;
};

export type Variant = {
  id: string;
  color_name: string;
  color_hex: string;
  color_family: string;
  sku: string;
  stock: number;
  position: number;
};

export type ProductImage = {
  id: string;
  variant_id: string | null;
  storage_path: string;
  alt: string;
  position: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  material: string | null;
  dimensions: string | null;
  care: string | null;
  price_cents: number;
  compare_at_price_cents: number | null;
  is_featured: boolean;
  popularity: number;
  search_text: string;
  created_at: string;
  /** Ajouté il y a moins de 14 jours (badge « Nouveau »). */
  is_new: boolean;
  category: Pick<Category, "id" | "slug" | "name"> | null;
  variants: Variant[];
  images: ProductImage[];
};

// ── Petites fonctions utiles ─────────────────────────────────────────

export const totalStock = (p: Product) => p.variants.reduce((sum, v) => sum + v.stock, 0);
export const isAvailable = (p: Product) => totalStock(p) > 0;

/** Photos d'une variante (ou toutes si la variante n'a pas de photo propre). */
export function imagesForVariant(p: Product, variantId?: string) {
  const own = p.images.filter((i) => i.variant_id === variantId);
  return own.length ? own : p.images;
}

export function similarProducts(all: Product[], product: Product, count = 4) {
  return all
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const sameA = a.category?.id === product.category?.id ? 1 : 0;
      const sameB = b.category?.id === product.category?.id ? 1 : 0;
      return sameB - sameA || b.popularity - a.popularity;
    })
    .slice(0, count);
}

// ── Filtres et tri de la boutique ────────────────────────────────────

export const COLOR_FAMILIES: Record<string, { label: string; hex: string }> = {
  beige: { label: "Beige", hex: "#d9c4a8" },
  blanc: { label: "Blanc", hex: "#f5f2ec" },
  noir: { label: "Noir", hex: "#2b2624" },
  gris: { label: "Gris", hex: "#9b9792" },
  marron: { label: "Marron", hex: "#7a5c4d" },
  rose: { label: "Rose", hex: "#e3bcb5" },
  rouge: { label: "Rouge", hex: "#b23a3a" },
  bordeaux: { label: "Bordeaux", hex: "#6e2a33" },
  orange: { label: "Orange", hex: "#c97b4f" },
  jaune: { label: "Jaune", hex: "#e2c46b" },
  vert: { label: "Vert", hex: "#8a9a7b" },
  bleu: { label: "Bleu", hex: "#5d7593" },
  violet: { label: "Violet", hex: "#a08bb3" },
  dore: { label: "Doré", hex: "#c9a660" },
};

export const PRICE_RANGES = [
  { value: "0-15", label: "Moins de 15 €", min: 0, max: 1500 },
  { value: "15-20", label: "15 € à 20 €", min: 1500, max: 2000 },
  { value: "20-30", label: "20 € à 30 €", min: 2000, max: 3000 },
  { value: "30-plus", label: "Plus de 30 €", min: 3000, max: Infinity },
] as const;

export const SORTS = [
  { value: "nouveautes", label: "Nouveautés" },
  { value: "popularite", label: "Les plus populaires" },
  { value: "prix-croissant", label: "Prix croissant" },
  { value: "prix-decroissant", label: "Prix décroissant" },
] as const;

export type ShopFilters = {
  category?: string;
  q?: string;
  colors: string[];
  price?: string;
  inStock: boolean;
  sort: (typeof SORTS)[number]["value"];
};

/** Lit les filtres depuis l'adresse de la page (?couleur=rose&prix=15-20…). */
export function parseFilters(
  searchParams: Record<string, string | string[] | undefined>,
  category?: string,
): ShopFilters {
  const one = (k: string) => {
    const v = searchParams[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const sort = SORTS.find((s) => s.value === one("tri"))?.value ?? "nouveautes";
  const colors = (one("couleur") ?? "").split(",").filter((c) => c in COLOR_FAMILIES);
  const price = PRICE_RANGES.find((r) => r.value === one("prix"))?.value;
  const q = one("q")?.trim().slice(0, 80) || undefined;
  return { category, q, colors, price, inStock: one("dispo") === "1", sort };
}

const unaccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function filterProducts(products: Product[], f: ShopFilters): Product[] {
  const range = PRICE_RANGES.find((r) => r.value === f.price);
  const words = f.q ? unaccent(f.q).split(/\s+/).filter(Boolean) : [];

  const result = products.filter((p) => {
    if (f.category && p.category?.slug !== f.category) return false;
    if (words.length && !words.every((w) => p.search_text.includes(w))) return false;
    if (f.colors.length && !p.variants.some((v) => f.colors.includes(v.color_family))) return false;
    if (range && (p.price_cents < range.min || p.price_cents >= range.max)) return false;
    if (f.inStock && !isAvailable(p)) return false;
    return true;
  });

  const sorters: Record<ShopFilters["sort"], (a: Product, b: Product) => number> = {
    nouveautes: (a, b) => b.created_at.localeCompare(a.created_at),
    popularite: (a, b) => b.popularity - a.popularity,
    "prix-croissant": (a, b) => a.price_cents - b.price_cents,
    "prix-decroissant": (a, b) => b.price_cents - a.price_cents,
  };
  // Les produits épuisés passent en fin de liste
  return result.sort((a, b) => Number(isAvailable(b)) - Number(isAvailable(a)) || sorters[f.sort](a, b));
}
