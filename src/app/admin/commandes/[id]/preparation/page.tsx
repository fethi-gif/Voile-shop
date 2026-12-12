import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { createClient } from "@/lib/supabase/server";
import { PrintButton } from "./print-button";

export const metadata: Metadata = { title: "Bon de préparation" };

/** Bon de préparation imprimable : la liste des articles à mettre dans le colis. */
export default async function PackingSlipPage({ params }: PageProps<"/admin/commandes/[id]/preparation">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: o } = await supabase
    .from("orders")
    .select("order_number, created_at, customer_first_name, customer_last_name, customer_phone, shipping_method, shipping_address, order_items(product_name, color_name, sku, quantity)")
    .eq("id", id)
    .maybeSingle();
  if (!o) notFound();
  const a = o.shipping_address as Record<string, string | null>;
  const items = o.order_items as { product_name: string; color_name: string | null; sku: string | null; quantity: number }[];
  const count = items.reduce((n, i) => n + i.quantity, 0);

  return (
    <div className="mx-auto max-w-2xl rounded-2xl bg-blanc p-8 print:max-w-none print:rounded-none print:p-0">
      <div className="no-print mb-6 flex justify-end"><PrintButton /></div>
      <div className="flex justify-between border-b border-encre pb-4">
        <div>
          <p className="font-serif text-2xl tracking-[0.12em] uppercase">{siteConfig.name}</p>
          <p className="text-sm">Bon de préparation</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold">{o.order_number}</p>
          <p className="text-sm">{new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(new Date(o.created_at))}</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-6 text-sm">
        <div>
          <p className="font-semibold">Destinataire</p>
          <p>{a.first_name} {a.last_name}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.postal_code} {a.city}<br />{o.customer_phone}</p>
        </div>
        <div>
          <p className="font-semibold">Livraison</p>
          <p>{o.shipping_method === "colissimo" ? "Colissimo — domicile" : "Mondial Relay — point relais"}</p>
        </div>
      </div>
      <table className="mt-6 w-full text-left text-sm">
        <thead><tr className="border-b border-encre"><th className="w-10 py-2">✓</th><th className="py-2">Article</th><th className="py-2">Coloris</th><th className="py-2">Réf.</th><th className="py-2 text-right">Qté</th></tr></thead>
        <tbody>
          {items.map((i, k) => (
            <tr key={k} className="border-b border-sable">
              <td className="py-3"><span className="inline-block size-5 rounded border border-encre" aria-hidden /></td>
              <td className="py-3 font-medium">{i.product_name}</td>
              <td className="py-3">{i.color_name}</td>
              <td className="py-3 text-xs">{i.sku}</td>
              <td className="py-3 text-right text-lg font-semibold">{i.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-right text-sm">Total : <strong>{count} article{count > 1 ? "s" : ""}</strong></p>
      <p className="mt-10 text-center text-sm italic">Merci {o.customer_first_name} pour votre commande ! ♡</p>
    </div>
  );
}
