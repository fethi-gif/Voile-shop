"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 rounded-full bg-encre px-4 text-sm font-medium text-blanc">
      <Printer className="size-4" /> Imprimer
    </button>
  );
}
