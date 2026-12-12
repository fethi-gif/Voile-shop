"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ShoppingBag, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { cartCount, cartSubtotal, useCart } from "@/lib/cart/store";
import { formatPrice } from "@/lib/utils";
import { CartLines } from "./cart-lines";
import { CheckoutButton } from "./checkout-button";
import { FreeShippingProgress } from "./free-shipping";
import { useCartRefresh } from "./use-cart-refresh";
import { useHydrated } from "./use-hydrated";

/** Panier en tiroir latéral, ouvert après un ajout ou un clic sur l'icône. */
export function CartDrawer({ freeShippingThresholdCents }: { freeShippingThresholdCents: number }) {
  const hydrated = useHydrated();
  const { lines, isOpen, close } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);
  useCartRefresh(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  if (!hydrated || !isOpen) return null;
  const subtotal = cartSubtotal(lines);

  return createPortal(
    <div className="fixed inset-0 z-[55]" role="dialog" aria-modal="true" aria-label="Mon panier">
      <div className="absolute inset-0 animate-fade-in bg-encre/30" onClick={close} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md animate-slide-in-right flex-col bg-blanc">
        <header className="flex items-center justify-between border-b border-sable px-5 py-4">
          <h2 className="text-2xl">Mon panier {lines.length > 0 && <span className="text-base text-taupe">({cartCount(lines)})</span>}</h2>
          <button ref={closeRef} type="button" onClick={close} aria-label="Fermer le panier" className="grid size-10 place-items-center rounded-full hover:bg-creme">
            <X className="size-5" strokeWidth={1.5} />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <ShoppingBag className="size-10 text-sable-fonce" strokeWidth={1} />
            <p className="font-serif text-2xl">Votre panier est vide</p>
            <ButtonLink href="/boutique" onClick={close}>Découvrir la boutique</ButtonLink>
          </div>
        ) : (
          <>
            <div className="px-5 pt-4">
              <FreeShippingProgress subtotalCents={subtotal} thresholdCents={freeShippingThresholdCents} />
            </div>
            <div className="flex-1 overflow-y-auto px-5">
              <CartLines lines={lines} onNavigate={close} />
            </div>
            <footer className="space-y-3 border-t border-sable px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="flex justify-between text-sm">
                <span>Sous-total</span>
                <span className="font-semibold">{formatPrice(subtotal / 100)}</span>
              </div>
              <p className="text-xs text-taupe">Frais de livraison et code promo calculés à l&apos;étape suivante.</p>
              <CheckoutButton onNavigate={close} />
              <Link href="/panier" onClick={close} className="block text-center text-sm underline underline-offset-4">
                Voir le panier en détail
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>,
    document.body,
  );
}
