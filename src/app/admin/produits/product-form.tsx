"use client";

import { useActionState, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Checkbox, Field, FormMessage, SubmitButton, TextArea } from "@/components/forms/fields";
import { COLOR_FAMILIES } from "@/lib/catalog-shared";
import { saveProductAction } from "./actions";

export type EditableVariant = {
  id?: string;
  color_name: string;
  color_hex: string;
  color_family: string;
  sku: string;
  stock: number;
  low_stock_threshold: number;
  is_active: boolean;
};

export type EditableProduct = {
  id?: string;
  name: string;
  description: string;
  category_id: string | null;
  material: string | null;
  dimensions: string | null;
  care: string | null;
  price_cents: number;
  compare_at_price_cents: number | null;
  is_visible: boolean;
  is_featured: boolean;
  variants: EditableVariant[];
};

const toEuros = (c: number | null) => (c == null ? "" : (c / 100).toFixed(2).replace(".", ","));
const inputClass = "h-11 w-full rounded-xl border border-sable-fonce bg-blanc px-3 text-sm focus:border-encre focus:outline-none";

/** Formulaire produit : infos, prix, catégorie, coloris avec stock. */
export function ProductForm({ product, categories }: { product?: EditableProduct; categories: { id: string; name: string }[] }) {
  const [state, action] = useActionState(saveProductAction, null);
  const [variants, setVariants] = useState<EditableVariant[]>(
    product?.variants.length
      ? product.variants
      : [{ color_name: "", color_hex: "#d9c4a8", color_family: "beige", sku: "", stock: 0, low_stock_threshold: 3, is_active: true }],
  );

  const update = (i: number, patch: Partial<EditableVariant>) =>
    setVariants((vs) => vs.map((v, k) => (k === i ? { ...v, ...patch } : v)));
  const move = (i: number, dir: -1 | 1) =>
    setVariants((vs) => {
      const next = [...vs];
      const j = i + dir;
      if (j < 0 || j >= next.length) return vs;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <form action={action} className="space-y-6" noValidate>
      {product?.id && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="variants" value={JSON.stringify(variants)} />
      <FormMessage state={state} />

      <section className="space-y-4 rounded-2xl border border-sable bg-blanc p-5">
        <h2 className="font-serif text-xl">Informations</h2>
        <Field label="Nom du produit" name="name" required defaultValue={product?.name} error={state?.errors?.name} />
        <TextArea label="Description" name="description" defaultValue={product?.description} rows={5} error={state?.errors?.description} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium">Catégorie</span>
            <select name="category_id" defaultValue={product?.category_id ?? ""} className={inputClass}>
              <option value="">— Aucune —</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <Field label="Matière" name="material" defaultValue={product?.material ?? ""} placeholder="Jersey de coton…" />
          <Field label="Dimensions" name="dimensions" defaultValue={product?.dimensions ?? ""} placeholder="180 × 70 cm" />
        </div>
        <TextArea label="Conseils d'entretien" name="care" defaultValue={product?.care ?? ""} rows={2} className="[&_textarea]:min-h-20" />
      </section>

      <section className="space-y-4 rounded-2xl border border-sable bg-blanc p-5">
        <h2 className="font-serif text-xl">Prix et visibilité</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Prix de vente (€)" name="price" inputMode="decimal" required defaultValue={toEuros(product?.price_cents ?? null)} placeholder="14,90" error={state?.errors?.price} />
          <Field label="Prix barré (€)" name="compare_price" inputMode="decimal" defaultValue={toEuros(product?.compare_at_price_cents ?? null)} hint="Pour afficher une promotion. Laissez vide sinon." error={state?.errors?.compare_price} />
        </div>
        <Checkbox name="is_visible" defaultChecked={product?.is_visible ?? true} label="Visible dans la boutique" />
        <Checkbox name="is_featured" defaultChecked={product?.is_featured ?? false} label="Mettre en avant sur l'accueil (best-sellers)" />
      </section>

      <section className="space-y-4 rounded-2xl border border-sable bg-blanc p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl">Coloris et stock</h2>
          <button
            type="button"
            onClick={() => setVariants((vs) => [...vs, { color_name: "", color_hex: "#d9c4a8", color_family: "beige", sku: "", stock: 0, low_stock_threshold: 3, is_active: true }])}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-encre px-3 text-sm hover:bg-encre hover:text-blanc"
          >
            <Plus className="size-4" /> Ajouter un coloris
          </button>
        </div>
        {state?.errors?.variants && <p className="text-sm text-erreur">{state.errors.variants}</p>}
        <ul className="space-y-3">
          {variants.map((v, i) => (
            <li key={v.id ?? `nouveau-${i}`} className="rounded-xl border border-sable p-4">
              <div className="grid gap-3 sm:grid-cols-[auto_1fr_1fr_1fr]">
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium">Couleur</span>
                  <input type="color" value={v.color_hex} onChange={(e) => update(i, { color_hex: e.target.value })} className="h-11 w-14 cursor-pointer rounded-xl border border-sable-fonce bg-blanc p-1" aria-label={`Couleur du coloris ${i + 1}`} />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium">Nom du coloris</span>
                  <input value={v.color_name} onChange={(e) => update(i, { color_name: e.target.value })} placeholder="Rose poudré" className={inputClass} />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium">Famille (filtre)</span>
                  <select value={v.color_family} onChange={(e) => update(i, { color_family: e.target.value })} className={inputClass}>
                    {Object.entries(COLOR_FAMILIES).map(([value, c]) => <option key={value} value={value}>{c.label}</option>)}
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium">Référence (SKU)</span>
                  <input value={v.sku} onChange={(e) => update(i, { sku: e.target.value.toUpperCase() })} placeholder="JERSEY-ROSE" className={inputClass} />
                </label>
              </div>
              <div className="mt-3 flex flex-wrap items-end gap-3">
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium">Stock</span>
                  <input type="number" min={0} value={v.stock} onChange={(e) => update(i, { stock: Number(e.target.value) })} className={`${inputClass} w-28`} />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium">Alerte sous</span>
                  <input type="number" min={0} value={v.low_stock_threshold} onChange={(e) => update(i, { low_stock_threshold: Number(e.target.value) })} className={`${inputClass} w-28`} />
                </label>
                <label className="flex h-11 items-center gap-2 text-sm">
                  <input type="checkbox" checked={v.is_active} onChange={(e) => update(i, { is_active: e.target.checked })} className="size-4 accent-rose-fonce" />
                  Coloris proposé
                </label>
                <div className="ml-auto flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Monter" className="grid size-10 place-items-center rounded-full hover:bg-creme disabled:opacity-30"><ArrowUp className="size-4" /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === variants.length - 1} aria-label="Descendre" className="grid size-10 place-items-center rounded-full hover:bg-creme disabled:opacity-30"><ArrowDown className="size-4" /></button>
                  <button
                    type="button"
                    onClick={() => variants.length > 1 && window.confirm("Supprimer ce coloris ?") && setVariants((vs) => vs.filter((_, k) => k !== i))}
                    disabled={variants.length === 1}
                    aria-label="Supprimer ce coloris"
                    className="grid size-10 place-items-center rounded-full text-erreur hover:bg-erreur/10 disabled:opacity-30"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <SubmitButton className="shadow-lg">{product?.id ? "Enregistrer les modifications" : "Créer le produit"}</SubmitButton>
      </div>
    </form>
  );
}
