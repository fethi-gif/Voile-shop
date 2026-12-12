"use client";

import { useActionState, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { Checkbox, Field, FormMessage, SubmitButton } from "@/components/forms/fields";
import { deleteCategoryAction, moveCategoryAction, saveCategoryAction } from "./actions";

type Category = { id: string; name: string; slug: string; description: string | null; is_visible: boolean; products: number };

function CategoryEditor({ category, onDone }: { category?: Category; onDone?: () => void }) {
  const [state, action] = useActionState(saveCategoryAction, null);
  return (
    <form action={async (fd) => { await action(fd); onDone?.(); }} className="space-y-3">
      {category && <input type="hidden" name="id" value={category.id} />}
      <FormMessage state={state} />
      <Field label="Nom" name="name" required defaultValue={category?.name} error={state?.errors?.name} />
      <Field label="Description (affichée en haut de la page catégorie)" name="description" defaultValue={category?.description ?? ""} />
      <Checkbox name="is_visible" defaultChecked={category?.is_visible ?? true} label="Visible dans la boutique" />
      <SubmitButton>{category ? "Enregistrer" : "Ajouter la catégorie"}</SubmitButton>
    </form>
  );
}

export function CategoryList({ categories }: { categories: Category[] }) {
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <ul className="divide-y divide-sable rounded-2xl border border-sable bg-blanc">
      {categories.map((c, i) => (
        <li key={c.id} className="p-4">
          {editing === c.id ? (
            <CategoryEditor category={c} onDone={() => setEditing(null)} />
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{c.name} {!c.is_visible && <span className="text-xs text-taupe">(masquée)</span>}</p>
                <p className="text-xs text-taupe">/boutique/{c.slug} · {c.products} produit{c.products > 1 ? "s" : ""}</p>
              </div>
              <form action={moveCategoryAction}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="dir" value="up" /><button disabled={i === 0} aria-label="Monter" className="grid size-9 place-items-center rounded-full hover:bg-creme disabled:opacity-30"><ArrowUp className="size-4" /></button></form>
              <form action={moveCategoryAction}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="dir" value="down" /><button disabled={i === categories.length - 1} aria-label="Descendre" className="grid size-9 place-items-center rounded-full hover:bg-creme disabled:opacity-30"><ArrowDown className="size-4" /></button></form>
              <button type="button" onClick={() => setEditing(c.id)} aria-label={`Modifier ${c.name}`} className="grid size-9 place-items-center rounded-full hover:bg-creme"><Pencil className="size-4" /></button>
              <form action={deleteCategoryAction} onSubmit={(e) => { if (!window.confirm(`Supprimer la catégorie « ${c.name} » ? Ses produits resteront en boutique, sans catégorie.`)) e.preventDefault(); }}>
                <input type="hidden" name="id" value={c.id} />
                <button aria-label={`Supprimer ${c.name}`} className="grid size-9 place-items-center rounded-full text-erreur hover:bg-erreur/10"><Trash2 className="size-4" /></button>
              </form>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function NewCategory() {
  return (
    <div className="rounded-2xl border border-sable bg-blanc p-5">
      <h2 className="mb-4 font-serif text-xl">Nouvelle catégorie</h2>
      <CategoryEditor />
    </div>
  );
}
