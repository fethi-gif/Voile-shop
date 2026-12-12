"use client";

import { ShoppingBag } from "lucide-react";
import { CartLines } from "@/components/cart/cart-lines";
import { CheckoutButton } from "@/components/cart/checkout-button";
import { FreeShippingProgress } from "@/components/cart/free-shipping";
import { useCartRefresh } from "@/components/cart/use-cart-refresh";
import { useHydrated } from "@/components/cart/use-hydrated";
import { ButtonLink } from "@/components/ui/button";
import { cartSubtotal, useCart } from "@/lib/cart/store";
import { formatPrice } from "@/lib/utils";

export function CartView({ settings }: { settings: { freeShippingThresholdCents: number; mondialRelayPriceCents: number } }) {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  useCartRefresh(hydrated);

  if (!hydrated) return <div className="h-64 animate-pulse rounded-2xl bg-creme" />;

  if (!lines.length) {
    return (
      <div className="rounded-2xl bg-creme px-6 py-16 text-center">
        <ShoppingBag className="mx-auto size-10 text-sable-fonce" strokeWidth={1} />
        <p className="mt-4 font-serif text-2xl">Votre panier est vide</p>
        <ButtonLink href="/boutique" className="mt-6">Découvrir la boutique</ButtonLink>
      </div>
    );
  }

  const subtotal = cartSubtotal(lines);
  const free = subtotal >= settings.freeShippingThresholdCents;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div>
        <CartLines lines={lines} />
      </div>
      <aside className="h-fit space-y-4 rounded-2xl border border-sable p-5 lg:sticky lg:top-28">
        <h2 className="text-2xl">Récapitulatif</h2>
        <FreeShippingProgress subtotalCents={subtotal} thresholdCents={settings.freeShippingThresholdCents} />
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>Sous-total</dt>
            <dd>{formatPrice(subtotal / 100)}</dd>
          </div>
          <div className="flex justify-between text-taupe">
            <dt>Livraison</dt>
            <dd>{free ? "Offerte" : `dès ${formatPrice(settings.mondialRelayPriceCents / 100)}`}</dd>
          </div>
        </dl>
        <p className="text-xs text-taupe">Le code promo et le mode de livraison se choisissent à l&apos;étape suivante.</p>
        <CheckoutButton />
      </aside>
    </div>
  );
}
