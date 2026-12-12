"use client";

import { create } from "zustand";
import { getFavoriteIdsAction } from "@/lib/favorites-actions";

/** Favoris de la cliente connectée, chargés une fois puis mis à jour localement. */
type FavoritesState = {
  ids: Set<string>;
  loaded: boolean;
  load: () => Promise<void>;
  set: (id: string, favorite: boolean) => void;
};

export const useFavorites = create<FavoritesState>()((set, get) => ({
  ids: new Set(),
  loaded: false,
  load: async () => {
    if (get().loaded) return;
    set({ loaded: true });
    const ids = await getFavoriteIdsAction();
    set({ ids: new Set(ids) });
  },
  set: (id, favorite) =>
    set((s) => {
      const ids = new Set(s.ids);
      if (favorite) ids.add(id);
      else ids.delete(id);
      return { ids };
    }),
}));
