import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/** Exécuté avant chaque page : maintient la session de la cliente à jour. */
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Toutes les pages sauf les fichiers statiques et les images
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|txt|xml)$).*)"],
};
