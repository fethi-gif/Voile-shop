"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Panier de la cliente, conservé dans le navigateur (même sans compte).
 * ⚠️ Les prix stockés ici servent seulement à l'affichage : au moment du
 * paiement, le serveur recalcule TOUT à partir de la base de données.
 */
export type CartLine = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  color: string;
  image: string;
  priceCents: number;
  quantity: number;
  /** Stock connu au dernier contrôle (limite la quantité). */
  maxStock: number;
};

export const MAX_PER_LINE = 10;

type CartState = {
  lines: CartLine[];
  isOpen: boolean;
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  /** Remplace les infos des lignes par les valeurs à jour venant du serveur. */
  sync: (fresh: { variantId: string; priceCents: number; maxStock: number; available: boolean }[]) => void;
  open: () => void;
  close: () => void;
};

const clamp = (q: number, max: number) => Math.max(0, Math.min(q, max, MAX_PER_LINE));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      add: (line, quantity = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.variantId === line.variantId);
          const lines = existing
            ? s.lines.map((l) =>
                l.variantId === line.variantId
                  ? { ...l, ...line, quantity: clamp(l.quantity + quantity, line.maxStock) }
                  : l,
              )
            : [...s.lines, { ...line, quantity: clamp(quantity, line.maxStock) }];
          return { lines: lines.filter((l) => l.quantity > 0), isOpen: true };
        }),
      setQuantity: (variantId, quantity) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (l.variantId === variantId ? { ...l, quantity: clamp(quantity, l.maxStock) } : l))
            .filter((l) => l.quantity > 0),
        })),
      remove: (variantId) => set((s) => ({ lines: s.lines.filter((l) => l.variantId !== variantId) })),
      clear: () => set({ lines: [] }),
      sync: (fresh) =>
        set((s) => ({
          lines: s.lines
            .map((l) => {
              const f = fresh.find((x) => x.variantId === l.variantId);
              if (!f || !f.available) return { ...l, quantity: 0 };
              return { ...l, priceCents: f.priceCents, maxStock: f.maxStock, quantity: clamp(l.quantity, f.maxStock) };
            })
            .filter((l) => l.quantity > 0),
        })),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: "panier",
      version: 1,
      // On ne garde que les lignes (pas l'état ouvert/fermé du tiroir)
      partialize: (s) => ({ lines: s.lines }),
    },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.priceCents * l.quantity, 0);
