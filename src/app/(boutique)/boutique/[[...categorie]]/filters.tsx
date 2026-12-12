"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };

export type FilterOptions = {
  colors: (Option & { hex: string })[];
  prices: Option[];
  sorts: Option[];
};

/**
 * Recherche, tri et filtres de la boutique. Tout est stocké dans l'adresse
 * de la page (?couleur=rose&tri=prix-croissant…) : on peut partager le lien.
 */
export function ShopToolbar({ options, resultCount }: { options: FilterOptions; resultCount: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Ferme le tiroir quand la page est masquée lors d'une navigation
  useLayoutEffect(() => () => setDrawerOpen(false), []);
  // Icône « loupe » du header : place le curseur dans la recherche
  useEffect(() => {
    if (params.get("recherche") === "1") searchRef.current?.focus();
  }, [params]);

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    next.delete("recherche");
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  const colors = (params.get("couleur") ?? "").split(",").filter(Boolean);
  const toggleColor = (c: string) => {
    const set = new Set(colors);
    if (set.has(c)) set.delete(c);
    else set.add(c);
    update({ couleur: [...set].join(",") || null });
  };
  const activeCount = colors.length + (params.get("prix") ? 1 : 0) + (params.get("dispo") ? 1 : 0);

  const filtersPanel = (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-3 text-xs font-medium uppercase tracking-[0.2em]">Couleur</legend>
        <div className="flex flex-wrap gap-2">
          {options.colors.map((c) => {
            const active = colors.includes(c.value);
            return (
              <button
                key={c.value}
                type="button"
                onClick={() => toggleColor(c.value)}
                aria-pressed={active}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors",
                  active ? "border-encre bg-encre text-blanc" : "border-sable-fonce hover:border-encre",
                )}
              >
                <span className="size-3.5 rounded-full border border-encre/15" style={{ backgroundColor: c.hex }} />
                {c.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-xs font-medium uppercase tracking-[0.2em]">Prix</legend>
        <div className="flex flex-wrap gap-2">
          {options.prices.map((p) => {
            const active = params.get("prix") === p.value;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => update({ prix: active ? null : p.value })}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm transition-colors",
                  active ? "border-encre bg-encre text-blanc" : "border-sable-fonce hover:border-encre",
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={params.get("dispo") === "1"}
          onChange={(e) => update({ dispo: e.target.checked ? "1" : null })}
          className="size-4 accent-rose-fonce"
        />
        Uniquement les articles en stock
      </label>

      {activeCount > 0 && (
        <button type="button" onClick={() => update({ couleur: null, prix: null, dispo: null })} className="text-sm underline underline-offset-4">
          Effacer les filtres
        </button>
      )}
    </div>
  );

  return (
    <div className={cn("transition-opacity", pending && "opacity-60")}>
      {/* Recherche */}
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          update({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim() || null });
        }}
        className="relative mb-5"
      >
        <label htmlFor="recherche-boutique" className="sr-only">Rechercher un produit</label>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-taupe" aria-hidden />
        <input
          ref={searchRef}
          id="recherche-boutique"
          name="q"
          type="search"
          defaultValue={params.get("q") ?? ""}
          key={params.get("q") ?? ""}
          placeholder="Rechercher : jersey, rose, soie…"
          className="h-12 w-full rounded-full border border-sable-fonce bg-blanc pr-4 pl-11 text-[15px] focus:border-encre focus:outline-none"
        />
      </form>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex h-11 items-center gap-2 rounded-full border border-sable-fonce px-4 text-sm hover:border-encre"
        >
          <SlidersHorizontal className="size-4" strokeWidth={1.5} />
          Filtres{activeCount > 0 && ` (${activeCount})`}
        </button>
        <p className="hidden text-sm text-taupe sm:block" aria-live="polite">
          {resultCount} article{resultCount > 1 ? "s" : ""}
        </p>
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only sm:not-sr-only">Trier par</span>
          <select
            value={params.get("tri") ?? "nouveautes"}
            onChange={(e) => update({ tri: e.target.value === "nouveautes" ? null : e.target.value })}
            className="h-11 rounded-full border border-sable-fonce bg-blanc px-4 text-sm focus:border-encre focus:outline-none"
          >
            {options.sorts.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </label>
      </div>

      {drawerOpen &&
        createPortal(
          <div className="fixed inset-0 z-[55]" role="dialog" aria-modal="true" aria-label="Filtres">
            <div className="absolute inset-0 animate-fade-in bg-encre/30" onClick={() => setDrawerOpen(false)} />
            <aside className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm animate-slide-in-left flex-col bg-blanc">
              <header className="flex items-center justify-between border-b border-sable px-5 py-4">
                <h2 className="text-2xl">Filtres</h2>
                <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Fermer les filtres" className="grid size-10 place-items-center rounded-full hover:bg-creme">
                  <X className="size-5" strokeWidth={1.5} />
                </button>
              </header>
              <div className="flex-1 overflow-y-auto px-5 py-6">{filtersPanel}</div>
              <footer className="border-t border-sable p-5">
                <button type="button" onClick={() => setDrawerOpen(false)} className="h-12 w-full rounded-full bg-encre text-sm font-medium text-blanc">
                  Voir les {resultCount} article{resultCount > 1 ? "s" : ""}
                </button>
              </footer>
            </aside>
          </div>,
          document.body,
        )}
    </div>
  );
}
