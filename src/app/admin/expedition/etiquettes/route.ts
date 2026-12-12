import { type NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getShippingProvider } from "@/lib/shipping";
import { createClient } from "@/lib/supabase/server";

/**
 * Impression des étiquettes en un seul PDF.
 * ?ids=<commandes séparées par des virgules>&format=A4 (feuille A4) ou A6 (imprimante thermique 10×15).
 */
export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (user?.profile?.role !== "admin") return new Response("Accès refusé", { status: 403 });

  const params = request.nextUrl.searchParams;
  const orderIds = z.array(z.uuid()).min(1).max(100).safeParse((params.get("ids") ?? "").split(",").filter(Boolean));
  const format = params.get("format") === "A6" ? "A6" : "A4";
  if (!orderIds.success) return new Response("Sélection invalide", { status: 400 });

  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("provider_parcel_id").in("id", orderIds.data).not("provider_parcel_id", "is", null);
  const parcelIds = (data ?? []).map((o) => o.provider_parcel_id as string);
  if (!parcelIds.length) return new Response("Aucune étiquette créée pour ces commandes.", { status: 404 });

  try {
    const pdf = await getShippingProvider().getLabelsPdf(parcelIds, format);
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="etiquettes-${format === "A6" ? "10x15" : "a4"}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    console.error("Téléchargement des étiquettes impossible", e);
    return new Response("Sendcloud n'a pas pu fournir les étiquettes. Réessayez dans un instant.", { status: 502 });
  }
}
