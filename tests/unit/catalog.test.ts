import { describe, expect, it } from "vitest";
import { filterProducts, parseFilters, type Product } from "@/lib/catalog-shared";

const base = (over: Partial<Product>): Product => ({
  id: "1", slug: "a", name: "A", description: "", material: null, dimensions: null, care: null,
  price_cents: 1500, compare_at_price_cents: null, is_featured: false, popularity: 0, search_text: "",
  created_at: "2026-01-01T00:00:00Z", is_new: false, category: { id: "c1", slug: "jersey", name: "Jersey" },
  variants: [{ id: "v", color_name: "Rose", color_hex: "#fff", color_family: "rose", sku: "S", stock: 3, position: 0 }],
  images: [], ...over,
});

const products = [
  base({ id: "1", name: "Jersey rose", search_text: "jersey rose", price_cents: 1490, popularity: 5 }),
  base({ id: "2", name: "Soie noire", search_text: "soie de medine noir", price_cents: 2490, popularity: 9,
    category: { id: "c2", slug: "soie", name: "Soie" },
    variants: [{ id: "w", color_name: "Noir", color_hex: "#000", color_family: "noir", sku: "T", stock: 0, position: 0 }] }),
];

describe("filtres de la boutique", () => {
  it("lit les paramètres d'adresse et ignore les valeurs inconnues", () => {
    const f = parseFilters({ couleur: "rose,inconnue", tri: "prix-croissant", prix: "nope" });
    expect(f.colors).toEqual(["rose"]);
    expect(f.sort).toBe("prix-croissant");
    expect(f.price).toBeUndefined();
  });

  it("recherche sans tenir compte des accents", () => {
    const r = filterProducts(products, parseFilters({ q: "Médine" }));
    expect(r.map((p) => p.id)).toEqual(["2"]);
  });

  it("filtre par couleur, prix et stock", () => {
    expect(filterProducts(products, parseFilters({ couleur: "noir" })).map((p) => p.id)).toEqual(["2"]);
    expect(filterProducts(products, parseFilters({ prix: "0-15" })).map((p) => p.id)).toEqual(["1"]);
    expect(filterProducts(products, parseFilters({ dispo: "1" })).map((p) => p.id)).toEqual(["1"]);
  });

  it("place les produits épuisés en fin de liste", () => {
    const r = filterProducts(products, parseFilters({ tri: "popularite" }));
    expect(r.map((p) => p.id)).toEqual(["1", "2"]);
  });
});
