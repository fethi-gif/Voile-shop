"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { MAX_PER_LINE, useCart, type CartLine } from "@/lib/cart/store";
import { productImageUrl } from "@/lib/images";
import { formatPrice } from "@/lib/utils";

/** Liste des articles du panier, avec modification des quantités. */
export function CartLines({ lines, onNavigate }: { lines: CartLine[]; onNavigate?: () => void }) {
  const { setQuantity, remove } = useCart();
  return (
    <ul className="divide-y divide-sable">
      {lines.map((line) => {
        const max = Math.min(line.maxStock, MAX_PER_LINE);
        return (
          <li key={line.variantId} className="flex gap-4 py-4">
            <Link href={`/produit/${line.slug}`} onClick={onNavigate} className="relative block aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl bg-creme">
              <Image src={productImageUrl(line.image)} alt="" fill sizes="80px" className="object-cover" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex justify-between gap-2">
                <div className="min-w-0">
                  <Link href={`/produit/${line.slug}`} onClick={onNavigate} className="font-serif text-lg leading-tight hover:underline">
                    {line.name}
                  </Link>
                  <p className="text-xs text-taupe">Coloris : {line.color}</p>
                </div>
                <p className="shrink-0 text-sm font-medium">{formatPrice((line.priceCents * line.quantity) / 100)}</p>
              </div>
              <div className="mt-auto flex items-center justify-between pt-2">
                <div className="flex items-center rounded-full border border-sable-fonce" role="group" aria-label={`Quantité de ${line.name}`}>
                  <button
                    type="button"
                    onClick={() => setQuantity(line.variantId, line.quantity - 1)}
                    aria-label="Retirer un article"
                    className="grid size-9 place-items-center rounded-full hover:bg-creme"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="w-6 text-center text-sm" aria-live="polite">{line.quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(line.variantId, line.quantity + 1)}
                    disabled={line.quantity >= max}
                    aria-label="Ajouter un article"
                    className="grid size-9 place-items-center rounded-full hover:bg-creme disabled:opacity-30"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(line.variantId)}
                  aria-label={`Supprimer ${line.name} du panier`}
                  className="grid size-9 place-items-center rounded-full text-taupe hover:bg-creme hover:text-erreur"
                >
                  <Trash2 className="size-4" strokeWidth={1.5} />
                </button>
              </div>
              {line.quantity >= line.maxStock && line.maxStock <= 5 && (
                <p className="mt-1 text-xs text-rose-fonce">Plus que {line.maxStock} en stock</p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
