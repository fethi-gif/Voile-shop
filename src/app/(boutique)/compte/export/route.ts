import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/**
 * Export RGPD : toutes les données de la cliente connectée, en JSON.
 * Les règles RLS garantissent qu'on ne lit que SES données.
 */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ erreur: "Non connectée" }, { status: 401 });

  const supabase = await createClient();
  const [addresses, favorites, orders, newsletter] = await Promise.all([
    supabase.from("addresses").select("*").eq("user_id", user.id),
    supabase.from("favorites").select("created_at, products(name, slug)").eq("user_id", user.id),
    supabase.from("orders").select("*, order_items(*)").eq("user_id", user.id),
    supabase.from("profiles").select("newsletter_opt_in, cart_reminder_opt_in, review_request_opt_in").eq("id", user.id).maybeSingle(),
  ]);

  const exportData = {
    exporte_le: new Date().toISOString(),
    profil: user.profile,
    preferences: newsletter.data,
    adresses: addresses.data ?? [],
    favoris: favorites.data ?? [],
    commandes: orders.data ?? [],
  };

  return new NextResponse(JSON.stringify(exportData, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="mes-donnees.json"`,
      "Cache-Control": "no-store",
    },
  });
}
