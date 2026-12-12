"use client";

import { useState, useTransition } from "react";
import { Loader2, Printer, Tag } from "lucide-react";
import { createLabelsAction } from "../../expedition/actions";

/** Création et impression de l'étiquette d'expédition d'une commande. */
export function LabelActions({ orderId, hasLabel, canCreate, testMode }: { orderId: string; hasLabel: boolean; canCreate: boolean; testMode: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (hasLabel) {
    return (
      <div className="space-y-2">
        <p className="text-sm">Étiquette créée ✓</p>
        <div className="flex flex-wrap gap-2">
          <a href={`/admin/expedition/etiquettes?format=A4&ids=${orderId}`} target="_blank" rel="noopener" className="inline-flex h-10 items-center gap-2 rounded-full border border-encre px-4 text-sm font-medium hover:bg-encre hover:text-blanc">
            <Printer className="size-4" /> A4
          </a>
          <a href={`/admin/expedition/etiquettes?format=A6&ids=${orderId}`} target="_blank" rel="noopener" className="inline-flex h-10 items-center gap-2 rounded-full border border-encre px-4 text-sm font-medium hover:bg-encre hover:text-blanc">
            <Printer className="size-4" /> 10×15 (thermique)
          </a>
        </div>
      </div>
    );
  }
  if (!canCreate) return null;

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const res = await createLabelsAction([orderId]);
            if (res.errors.length) setError(res.errors.join("\n"));
          })
        }
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-encre text-sm font-medium text-blanc hover:bg-rose-fonce disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Tag className="size-4" />}
        Créer l&apos;étiquette d&apos;expédition
      </button>
      {testMode && <p className="text-xs text-taupe">Mode test Sendcloud : l&apos;étiquette est gratuite et ne peut pas servir à un vrai envoi.</p>}
      {error && <p role="alert" className="text-sm whitespace-pre-line text-erreur">{error}</p>}
    </div>
  );
}
