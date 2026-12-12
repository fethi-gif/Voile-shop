import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { renderInvoicePdf, type InvoiceOrder } from "@/lib/pdf/invoice";
import { getShopSettings } from "@/lib/shop-settings";
import { createClient } from "@/lib/supabase/server";

/** Téléchargement de la facture PDF d'une commande (uniquement la sienne, grâce au RLS). */
export async function GET(_request: NextRequest, ctx: RouteContext<"/compte/commandes/[id]/facture">) {
  const { id } = await ctx.params;
  if (!z.uuid().safeParse(id).success) return NextResponse.json({ erreur: "Introuvable" }, { status: 404 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ erreur: "Non connectée" }, { status: 401 });

  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select("order_number, invoice_number, invoiced_at, email, customer_first_name, customer_last_name, shipping_address, shipping_method, subtotal_cents, discount_cents, shipping_cents, total_cents, promo_code, order_items(product_name, color_name, sku, unit_price_cents, quantity, line_total_cents)")
    .eq("id", id)
    .maybeSingle<InvoiceOrder>();
  if (!order?.invoice_number) return NextResponse.json({ erreur: "Facture introuvable" }, { status: 404 });

  const pdf = await renderInvoicePdf(order, await getShopSettings());
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="facture-${order.invoice_number}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
