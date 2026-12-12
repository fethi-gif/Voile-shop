"use client";

import dynamic from "next/dynamic";
import { useState, useTransition } from "react";
import { Loader2, MapPin, Search } from "lucide-react";
import type { RelayPoint } from "@/lib/shipping/provider";
import { cn } from "@/lib/utils";
import { searchRelayPointsAction } from "./relay-actions";

// La carte ne s'affiche que dans le navigateur
const RelayMap = dynamic(() => import("./relay-map"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl bg-creme sm:h-80" />,
});

export type SelectedRelay = Pick<RelayPoint, "id" | "name" | "street" | "postalCode" | "city">;

const km = (m: number | null) => (m == null ? "" : m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1).replace(".", ",")} km`);

/** Choix du point relais : recherche par code postal, liste et carte. */
export function RelayPicker({
  defaultPostalCode,
  value,
  onChange,
  error,
}: {
  defaultPostalCode: string;
  value: SelectedRelay | null;
  onChange: (relay: SelectedRelay | null) => void;
  error?: string;
}) {
  const [postalCode, setPostalCode] = useState(defaultPostalCode);
  const [points, setPoints] = useState<RelayPoint[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const search = () =>
    start(async () => {
      setMessage(null);
      const res = await searchRelayPointsAction(postalCode);
      if (res.ok) {
        setPoints(res.points);
      } else {
        setPoints([]);
        setMessage(res.message);
      }
    });

  const select = (id: string) => {
    const p = points.find((x) => x.id === id);
    if (p) onChange({ id: p.id, name: p.name, street: p.street, postalCode: p.postalCode, city: p.city });
  };

  return (
    <div className="space-y-3 rounded-xl bg-creme/60 p-4">
      {value ? (
        <div className="flex items-start gap-3 rounded-xl border border-encre bg-blanc p-3 text-sm">
          <MapPin className="mt-0.5 size-5 shrink-0 text-rose-fonce" strokeWidth={1.5} aria-hidden />
          <div className="flex-1">
            <p className="font-medium">{value.name}</p>
            <p className="text-taupe">{value.street}, {value.postalCode} {value.city}</p>
          </div>
          <button type="button" onClick={() => onChange(null)} className="text-xs underline underline-offset-4">Changer</button>
        </div>
      ) : (
        <>
          <p className="text-sm font-medium">Choisissez votre point relais</p>
          <div className="flex gap-2">
            <label htmlFor="relay-cp" className="sr-only">Code postal</label>
            <input
              id="relay-cp"
              inputMode="numeric"
              maxLength={5}
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); search(); } }}
              placeholder="Code postal"
              className="h-11 w-36 rounded-xl border border-sable-fonce bg-blanc px-3 text-sm focus:border-encre focus:outline-none"
            />
            <button type="button" onClick={search} disabled={pending} className="inline-flex h-11 items-center gap-2 rounded-xl bg-encre px-4 text-sm text-blanc disabled:opacity-60">
              {pending ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />} Rechercher
            </button>
          </div>
          {(message || error) && <p role="alert" className="text-sm text-erreur">{message ?? error}</p>}
          {points.length > 0 && (
            <>
              <RelayMap points={points} selectedId={null} onSelect={select} />
              <ul className="max-h-80 space-y-2 overflow-y-auto" aria-label="Points relais trouvés">
                {points.map((p) => (
                  <li key={p.id} className="rounded-xl border border-sable bg-blanc p-3 text-sm">
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <p className="font-medium">{p.name}</p>
                        <p className="text-taupe">{p.street}, {p.postalCode} {p.city}{p.distanceMeters != null && ` · ${km(p.distanceMeters)}`}</p>
                        {p.openingTimes && (
                          <button type="button" onClick={() => setOpenId(openId === p.id ? null : p.id)} className="mt-1 text-xs underline underline-offset-4">
                            {openId === p.id ? "Masquer les horaires" : "Voir les horaires"}
                          </button>
                        )}
                        {openId === p.id && p.openingTimes && (
                          <ul className="mt-1 text-xs text-taupe">{p.openingTimes.map((t) => <li key={t}>{t}</li>)}</ul>
                        )}
                      </div>
                      <button type="button" onClick={() => select(p.id)} className={cn("h-9 shrink-0 rounded-full border border-encre px-3 text-xs font-medium hover:bg-encre hover:text-blanc")}>
                        Choisir
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </div>
  );
}
