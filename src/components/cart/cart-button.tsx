"use client";

import { ShoppingBag } from "lucide-react";
import { cartCount, useCart } from "@/lib/cart/store";
import { useHydrated } from "./use-hydrated";

/** Icône panier du header, avec le nombre d'articles. */
export function CartButton() {
  const hydrated = useHydrated();
  const { lines, open } = useCart();
  const count = hydrated ? cartCount(lines) : 0;
  return (
    <button
      type="button"
      onClick={open}
      aria-label={count ? `Mon panier, ${count} article${count > 1 ? "s" : ""}` : "Mon panier"}
      className="relative grid size-10 place-items-center rounded-full transition-colors hover:bg-creme"
    >
      <ShoppingBag className="size-5" strokeWidth={1.5} />
      {count > 0 && (
        <span className="absolute top-0.5 right-0.5 grid min-w-[18px] place-items-center rounded-full bg-rose-fonce px-1 text-[10px] leading-[18px] font-semibold text-blanc">
          {count}
        </span>
      )}
    </button>
  );
}
