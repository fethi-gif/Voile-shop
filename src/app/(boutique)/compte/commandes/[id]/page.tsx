import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft, Download } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { orderStatusLabels } from "@/lib/orders";
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { AccountSkeleton } from "../../ui";

export const metadata: Metadata = { title: "Détail de la commande", robots: { index: false } };

export default function OrderDetailPage(props: PageProps<"/compte/commandes/[id]">) {
  return (
    <>
      <Link href="/compte/commandes" className="mb-6 inline-flex items-center gap-1 text-sm text-taupe hover:text-encre">
        <ChevronLeft className="size-4" /> Mes commandes
      </Link>
      <Suspense fallback={<AccountSkeleton />}>
        <OrderDetail params={props.params} />
      </Suspense>
    </>
  );
}

type Detail = {
  id: string;
  order_number: string;
  status: OrderStatus;
  created_at: string;
  shipping_method: string;
  shipping_address: Record<string, string | null>;
  subtotal_cents: number;
  discount_cents: number;
  shipping_cents: number;
  total_cents: number;
  invoice_number: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  order_items: { product_name: string; color_name: string | null; quantity: number; line_total_cents: number }[];
};

const dateFr = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });

async function OrderDetail({ params }: Pick<PageProps<"/compte/commandes/[id]">, "params">) {
  const { id } = await params;
  await requireUser(`/compte/commandes/${id}`);
  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select("id, order_number, status, created_at, shipping_method, shipping_address, subtotal_cents, discount_cents, shipping_cents, total_cents, invoice_number, tracking_number, tracking_url, order_items(product_name, color_name, quantity, line_total_cents)")
    .eq("id", id)
    .maybeSingle<Detail>();
  if (!order) notFound();
  const a = order.shipping_address;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl">Commande {order.order_number}</h1>
          <p className="mt-1 text-sm text-taupe">Passée le {dateFr.format(new Date(order.created_at))}</p>
        </div>
        <span className="rounded-full bg-creme px-4 py-1.5 text-sm">{orderStatusLabels[order.status]}</span>
      </div>

      {order.tracking_number && (
        <p className="rounded-xl bg-rose-pale px-4 py-3 text-sm">
          Colis expédié — suivi :{" "}
          {order.tracking_url ? (
            <a href={order.tracking_url} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">{order.tracking_number}</a>
          ) : (
            <strong>{order.tracking_number}</strong>
          )}
        </p>
      )}

      <section className="rounded-2xl border border-sable p-5">
        <ul className="divide-y divide-sable text-sm">
          {order.order_items.map((i, k) => (
            <li key={k} className="flex justify-between gap-4 py-3">
              <span>{i.quantity} × {i.product_name}{i.color_name && <span className="text-taupe"> — {i.color_name}</span>}</span>
              <span>{formatPrice(i.line_total_cents / 100)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 border-t border-sable pt-3 text-sm">
          <div className="flex justify-between"><dt>Sous-total</dt><dd>{formatPrice(order.subtotal_cents / 100)}</dd></div>
          {order.discount_cents > 0 && <div className="flex justify-between"><dt>Remise</dt><dd>−{formatPrice(order.discount_cents / 100)}</dd></div>}
          <div className="flex justify-between"><dt>Livraison</dt><dd>{order.shipping_cents ? formatPrice(order.shipping_cents / 100) : "Offerte"}</dd></div>
          <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{formatPrice(order.total_cents / 100)}</dd></div>
        </dl>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-sable p-5 text-sm leading-6">
          <h2 className="mb-2 font-serif text-xl">Livraison</h2>
          <p>{order.shipping_method === "colissimo" ? "Colissimo — à domicile" : "Mondial Relay — point relais"}</p>
          <p className="text-taupe">{a.first_name} {a.last_name}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.postal_code} {a.city}</p>
        </div>
        <div className="rounded-2xl border border-sable p-5 text-sm">
          <h2 className="mb-2 font-serif text-xl">Facture</h2>
          {order.invoice_number ? (
            <a href={`/compte/commandes/${order.id}/facture`} className="inline-flex items-center gap-2 rounded-full border border-encre px-4 py-2 hover:bg-encre hover:text-blanc">
              <Download className="size-4" /> Facture {order.invoice_number}
            </a>
          ) : (
            <p className="text-taupe">La facture sera disponible une fois le paiement confirmé.</p>
          )}
        </div>
      </section>
    </div>
  );
}
