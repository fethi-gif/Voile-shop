"use client";

import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { FavoriteButton } from "@/components/shop/favorite-button";
import { Price } from "@/components/shop/price";
import { imagesForVariant, type Product } from "@/lib/catalog-shared";
import { MAX_PER_LINE, useCart } from "@/lib/cart/store";
import { cn } from "@/lib/utils";
import { Gallery } from "./gallery";

/** Partie interactive de la fiche produit : galerie, choix du coloris, quantité, panier. */
export function ProductDetails({ product }: { product: Product }) {
  // Coloris sélectionné par défaut : le premier disponible
  const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);

  const variant = product.variants.find((v) => v.id === variantId) ?? firstAvailable;
  const images = imagesForVariant(product, variant?.id);
  const max = Math.min(variant?.stock ?? 0, MAX_PER_LINE);

  const addToCart = () => {
    if (!variant || variant.stock <= 0) return;
    add(
      {
        variantId: variant.id,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        color: variant.color_name,
        image: images[0]?.storage_path ?? "",
        priceCents: product.price_cents,
        maxStock: variant.stock,
      },
      quantity,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
      <Gallery images={images} productName={product.name} />

      <div className="lg:pt-4">
        {product.category && <p className="mb-2 text-xs font-medium uppercase tracking-[0.25em] text-or">{product.category.name}</p>}
        <h1 className="text-4xl sm:text-5xl">{product.name}</h1>
        <Price cents={product.price_cents} compareCents={product.compare_at_price_cents} className="mt-3 text-xl" />

        {/* Coloris */}
        <fieldset className="mt-7">
          <legend className="mb-3 text-sm">
            Coloris : <span className="font-medium">{variant?.color_name}</span>
          </legend>
          <div className="flex flex-wrap gap-3">
            {product.variants.map((v) => {
              const selected = v.id === variant?.id;
              const soldOut = v.stock <= 0;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setVariantId(v.id);
                    setQuantity(1);
                  }}
                  aria-pressed={selected}
                  aria-label={`${v.color_name}${soldOut ? " (épuisé)" : ""}`}
                  title={v.color_name}
                  className={cn(
                    "relative size-10 rounded-full border-2 p-0.5 transition-colors",
                    selected ? "border-encre" : "border-transparent hover:border-sable-fonce",
                  )}
                >
                  <span className="block size-full rounded-full border border-encre/15" style={{ backgroundColor: v.color_hex }} />
                  {soldOut && (
                    <span className="absolute inset-0 m-auto h-px w-9 -rotate-45 bg-encre/60" aria-hidden />
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Stock */}
        <p className="mt-5 text-sm" aria-live="polite">
          {!variant || variant.stock <= 0 ? (
            <span className="text-erreur">Ce coloris est épuisé</span>
          ) : variant.stock <= 5 ? (
            <span className="font-medium text-rose-fonce">Plus que {variant.stock} en stock — commandez vite !</span>
          ) : (
            <span className="text-succes">En stock, expédié sous 1 à 2 jours ouvrés</span>
          )}
        </p>

        {/* Quantité + panier + favoris */}
        <div className="mt-5 flex gap-3">
          <div className="flex items-center rounded-full border border-sable-fonce" role="group" aria-label="Quantité">
            <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Diminuer la quantité" className="grid size-12 place-items-center rounded-full hover:bg-creme">
              <Minus className="size-4" />
            </button>
            <span className="w-6 text-center" aria-live="polite">{quantity}</span>
            <button type="button" onClick={() => setQuantity((q) => Math.min(max, q + 1))} disabled={quantity >= max} aria-label="Augmenter la quantité" className="grid size-12 place-items-center rounded-full hover:bg-creme disabled:opacity-30">
              <Plus className="size-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={addToCart}
            disabled={!variant || variant.stock <= 0}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-encre text-sm font-medium text-blanc transition-colors hover:bg-rose-fonce disabled:opacity-40"
          >
            {added ? <Check className="size-4" /> : <ShoppingBag className="size-4" strokeWidth={1.5} />}
            {added ? "Ajouté !" : variant && variant.stock > 0 ? "Ajouter au panier" : "Épuisé"}
          </button>
          <FavoriteButton productId={product.id} productName={product.name} size="lg" />
        </div>

        <p className="mt-6 text-[15px] leading-7 text-taupe">{product.description}</p>

        {/* Détails */}
        <div className="mt-6 divide-y divide-sable border-y border-sable">
          {[
            ["Matière", product.material],
            ["Dimensions", product.dimensions],
            ["Conseils d'entretien", product.care],
          ]
            .filter(([, v]) => v)
            .map(([label, value]) => (
              <details key={label} className="group py-4" open={label === "Matière"}>
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                  {label}
                  <Plus className="size-4 transition-transform group-open:rotate-45" aria-hidden />
                </summary>
                <p className="mt-3 text-sm leading-6 text-taupe">{value}</p>
              </details>
            ))}
          <details className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
              Livraison & retours
              <Plus className="size-4 transition-transform group-open:rotate-45" aria-hidden />
            </summary>
            <p className="mt-3 text-sm leading-6 text-taupe">
              Expédition sous 1 à 2 jours ouvrés en point relais Mondial Relay ou à domicile en Colissimo. Livraison
              offerte dès 49 €. Vous disposez de 14 jours pour changer d&apos;avis.
            </p>
          </details>
        </div>
      </div>
    </div>
  );
}
