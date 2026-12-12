"use client";

import { useEffect } from "react";
import { refreshCartAction } from "@/lib/cart/actions";
import { useCart } from "@/lib/cart/store";

/** Met à jour prix et stocks du panier depuis le serveur quand `active` devient vrai. */
export function useCartRefresh(active: boolean) {
  const sync = useCart((s) => s.sync);
  useEffect(() => {
    if (!active) return;
    const ids = useCart.getState().lines.map((l) => l.variantId);
    if (!ids.length) return;
    let cancelled = false;
    refreshCartAction(ids).then((fresh) => {
      if (!cancelled) sync(fresh);
    });
    return () => {
      cancelled = true;
    };
  }, [active, sync]);
}
