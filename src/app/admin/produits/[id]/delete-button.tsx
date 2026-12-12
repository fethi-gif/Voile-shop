"use client";

import type { ReactNode } from "react";

export function DeleteProductButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="submit"
      onClick={(e) => { if (!window.confirm("Supprimer définitivement ce produit et ses photos ?")) e.preventDefault(); }}
      className="inline-flex h-10 items-center gap-2 rounded-full border border-erreur px-4 text-sm font-medium text-erreur hover:bg-erreur hover:text-blanc"
    >
      {children}
    </button>
  );
}
