"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { PERIODS } from "@/lib/admin/periods";
import { cn } from "@/lib/utils";

/** Choix de la période du tableau de bord (enregistré dans l'adresse de la page). */
export function PeriodPicker() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const current = params.get("periode") ?? "mois";

  const go = (next: Record<string, string | null>) => {
    const p = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    start(() => router.replace(`${pathname}?${p.toString()}`, { scroll: false }));
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", pending && "opacity-60")}>
      <div className="flex flex-wrap gap-1 rounded-full bg-blanc p-1 shadow-sm">
        {PERIODS.map((p) => (
          <button
            key={p.value}
            type="button"
            onClick={() => go({ periode: p.value, ...(p.value !== "perso" && { du: null, au: null }) })}
            aria-pressed={current === p.value}
            className={cn("rounded-full px-3 py-1.5 text-sm", current === p.value ? "bg-encre text-blanc" : "hover:bg-creme")}
          >
            {p.label}
          </button>
        ))}
      </div>
      {current === "perso" && (
        <form
          className="flex items-center gap-2 text-sm"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            go({ periode: "perso", du: String(f.get("du") || "") || null, au: String(f.get("au") || "") || null });
          }}
        >
          <label className="sr-only" htmlFor="du">Du</label>
          <input id="du" name="du" type="date" defaultValue={params.get("du") ?? ""} className="h-9 rounded-full border border-sable-fonce bg-blanc px-3" />
          <span aria-hidden>→</span>
          <label className="sr-only" htmlFor="au">Au</label>
          <input id="au" name="au" type="date" defaultValue={params.get("au") ?? ""} className="h-9 rounded-full border border-sable-fonce bg-blanc px-3" />
          <button type="submit" className="h-9 rounded-full bg-encre px-4 text-blanc">OK</button>
        </form>
      )}
    </div>
  );
}
