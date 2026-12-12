"use client";

import { createContext, use, useState, useTransition, type ReactNode } from "react";
import { FileText, Loader2, Printer, Tag } from "lucide-react";
import { createLabelsAction } from "../expedition/actions";

type Selection = { selected: Set<string>; toggle: (id: string) => void; setAll: (ids: string[]) => void };
const Ctx = createContext<Selection | null>(null);

/** Sélection de plusieurs commandes pour les actions groupées. */
export function BulkProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  return <Ctx value={{ selected, toggle, setAll: (ids) => setSelected(new Set(ids)) }}>{children}</Ctx>;
}

export function RowCheckbox({ id, label }: { id: string; label: string }) {
  const ctx = use(Ctx)!;
  return (
    <input
      type="checkbox"
      checked={ctx.selected.has(id)}
      onChange={() => ctx.toggle(id)}
      aria-label={`Sélectionner ${label}`}
      className="relative z-10 size-4 accent-rose-fonce"
    />
  );
}

export function SelectAll({ ids }: { ids: string[] }) {
  const ctx = use(Ctx)!;
  const all = ids.length > 0 && ids.every((id) => ctx.selected.has(id));
  return (
    <input
      type="checkbox"
      checked={all}
      onChange={() => ctx.setAll(all ? [] : ids)}
      aria-label="Tout sélectionner"
      className="size-4 accent-rose-fonce"
    />
  );
}

/** Barre d'actions : créer les étiquettes, les imprimer (A4 ou 10×15), bons de préparation. */
export function BulkBar({ shippingEnabled }: { shippingEnabled: boolean }) {
  const ctx = use(Ctx)!;
  const [pending, start] = useTransition();
  const [report, setReport] = useState<string | null>(null);
  const ids = [...ctx.selected];
  const n = ids.length;
  if (!n && !report) return null;

  const createLabels = () =>
    start(async () => {
      const res = await createLabelsAction(ids);
      setReport(
        [res.created ? `${res.created} étiquette${res.created > 1 ? "s" : ""} créée${res.created > 1 ? "s" : ""}.` : "", ...res.errors]
          .filter(Boolean)
          .join("\n"),
      );
    });
  const open = (url: string) => window.open(url, "_blank", "noopener");

  return (
    <div className="sticky top-2 z-20 mb-4 rounded-2xl border border-encre bg-blanc p-3 shadow-lg">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-2 text-sm font-medium">{n} sélectionnée{n > 1 ? "s" : ""}</span>
        {shippingEnabled && (
          <button type="button" disabled={!n || pending} onClick={createLabels} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-encre px-3 text-sm text-blanc disabled:opacity-50">
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Tag className="size-4" />} Créer les étiquettes
          </button>
        )}
        <button type="button" disabled={!n} onClick={() => open(`/admin/expedition/etiquettes?format=A4&ids=${ids.join(",")}`)} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-encre px-3 text-sm disabled:opacity-50">
          <Printer className="size-4" /> Étiquettes A4
        </button>
        <button type="button" disabled={!n} onClick={() => open(`/admin/expedition/etiquettes?format=A6&ids=${ids.join(",")}`)} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-encre px-3 text-sm disabled:opacity-50">
          <Printer className="size-4" /> Étiquettes 10×15
        </button>
        <button type="button" disabled={!n} onClick={() => open(`/admin/expedition/preparation?ids=${ids.join(",")}`)} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-encre px-3 text-sm disabled:opacity-50">
          <FileText className="size-4" /> Bons de préparation
        </button>
        <button type="button" onClick={() => { ctx.setAll([]); setReport(null); }} className="ml-auto text-sm text-taupe underline underline-offset-4">Effacer</button>
      </div>
      {report && <p role="status" className="mt-2 rounded-xl bg-creme px-3 py-2 text-sm whitespace-pre-line">{report}</p>}
    </div>
  );
}
