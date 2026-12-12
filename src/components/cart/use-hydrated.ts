"use client";

import { useSyncExternalStore } from "react";

/** Vrai une fois dans le navigateur (le panier vit dans le navigateur, pas sur le serveur). */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
