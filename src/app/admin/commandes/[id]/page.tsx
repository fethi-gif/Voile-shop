import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Download, ExternalLink, Printer } from "lucide-react";
import { Card, SmallLink, StatusBadge, formatDateTime } from "@/components/admin/ui";
import { getShippingProvider } from "@/lib/shipping";
import { sendcloudTestMode } from "@/lib/shipping/sendcloud";
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { LabelActions } from "./label-actions";
import { NoteForm, RefundForm, StatusActions } from "./order-actions";

export const metadata: Metadata = { title: "Commande" };

type Detail = {
  id: string; order_number: string; status: OrderStatus; email: string; customer_first_name: string; customer_last_name: string;
  customer_phone: string | null; user_id: string | null; shipping_method: string; shipping_address: Record<string, string | null>;
  relay_point: Record<string, string> | null; subtotal_cents: number; discount_cents: number; shipping_cents: number;
  total_cents: number; refunded_cents: number; promo_code: string | null; stripe_payment_intent_id: string | null;
  tracking_number: string | null; tracking_url: string | null; invoice_number: string | null; is_demo: boolean; provider_parcel_id: string | null;
  created_at: string; paid_at: string | null; shipped_at: string | null; delivered_at: string | null;
  order_items: { id: string; product_id: string | null; product_name: string; color_name: string | null; sku: string | null; unit_price_cents: number; quantity: number; line_total_cents: number }[];
  order_events: { id: string; type: string; message: string; created_at: string }[];
};

const eur = (c: number) => formatPrice(c / 100);

export default async function AdminOrderPage({ params }: PageProps<"/admin/commandes/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: o } = await supabase
    .from("orders")
    .select("*, order_items(id, product_id, product_name, color_name, sku, unit_price_cents, quantity, line_total_cents), order_events(id, type, message, created_at)")
    .eq("id", id)
    .maybeSingle<Detail>();
  if (!o) notFound();
  const a = o.shipping_address;
  const events = [...o.order_events].sort((x, y) => y.created_at.localeCompare(x.created_at));
  const remaining = o.total_cents - o.refunded_cents;
  const paid = !["en_attente_paiement", "annulee"].includes(o.status);

  return (
    <>
      <Link href="/admin/commandes" className="mb-4 inline-flex items-center gap-1 text-sm text-taupe hover:text-encre">
        <ChevronLeft className="size-4" /> Commandes
      </Link>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex flex-wrap items-center gap-3 text-3xl sm:text-4xl">
            {o.order_number} <StatusBadge status={o.status} />
            {o.is_demo && <span className="rounded bg-sable px-2 py-0.5 text-xs text-taupe">démo</span>}
          </h1>
          <p className="mt-1 text-sm text-taupe">Passée le {formatDateTime(o.created_at)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <SmallLink href={`/admin/commandes/${o.id}/preparation`} target="_blank"><Printer className="size-4" /> Bon de préparation</SmallLink>
          {o.invoice_number && !o.is_demo && (
            <a href={`/admin/commandes/${o.id}/facture`} className="inline-flex h-10 items-center gap-2 rounded-full border border-encre px-4 text-sm font-medium hover:bg-encre hover:text-blanc">
              <Download className="size-4" /> Facture {o.invoice_number}
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card title="Articles">
            <ul className="divide-y divide-sable text-sm">
              {o.order_items.map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-4 py-3">
                  <span>
                    <span className="font-medium">{i.quantity} ×</span>{" "}
                    {i.product_id ? <Link href={`/admin/produits/${i.product_id}`} className="hover:underline">{i.product_name}</Link> : i.product_name}
                    {i.color_name && <span className="text-taupe"> — {i.color_name}</span>}
                    {i.sku && <span className="block text-xs text-taupe">Réf. {i.sku}</span>}
                  </span>
                  <span className="text-right">
                    {eur(i.line_total_cents)}
                    {i.quantity > 1 && <span className="block text-xs text-taupe">{eur(i.unit_price_cents)} l&apos;unité</span>}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-sable pt-3 text-sm">
              <div className="flex justify-between"><dt>Sous-total</dt><dd>{eur(o.subtotal_cents)}</dd></div>
              {o.discount_cents > 0 && <div className="flex justify-between"><dt>Remise {o.promo_code && `(${o.promo_code})`}</dt><dd>−{eur(o.discount_cents)}</dd></div>}
              <div className="flex justify-between"><dt>Livraison</dt><dd>{o.shipping_cents ? eur(o.shipping_cents) : "Offerte"}</dd></div>
              <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{eur(o.total_cents)}</dd></div>
              {o.refunded_cents > 0 && <div className="flex justify-between text-erreur"><dt>Remboursé</dt><dd>−{eur(o.refunded_cents)}</dd></div>}
            </dl>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card title="Cliente">
              <p className="text-sm leading-6">
                <Link href={`/admin/clientes/${encodeURIComponent(o.email.toLowerCase())}`} className="font-medium hover:underline">
                  {o.customer_first_name} {o.customer_last_name}
                </Link>
                <br />
                <a href={`mailto:${o.email}`} className="underline underline-offset-4">{o.email}</a>
                {o.customer_phone && <><br /><a href={`tel:${o.customer_phone}`}>{o.customer_phone}</a></>}
                <br />
                <span className="text-taupe">{o.user_id ? "A un compte client" : "Commande en invitée"}</span>
              </p>
            </Card>
            <Card title="Livraison">
              <p className="text-sm leading-6">
                <strong className="font-medium">{o.shipping_method === "colissimo" ? "Colissimo — domicile" : "Mondial Relay — point relais"}</strong>
                <br />
                {a.first_name} {a.last_name}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.postal_code} {a.city}
                {o.relay_point && <><br /><span className="text-taupe">Point relais : {o.relay_point.name}</span></>}
              </p>
              {o.tracking_number && (
                <p className="mt-3 text-sm">
                  Suivi :{" "}
                  {o.tracking_url ? (
                    <a href={o.tracking_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4">
                      {o.tracking_number} <ExternalLink className="size-3" />
                    </a>
                  ) : o.tracking_number}
                </p>
              )}
            </Card>
          </div>

          <Card title="Historique">
            <ol className="space-y-3 border-l border-sable pl-4 text-sm">
              {events.map((e) => (
                <li key={e.id} className="relative">
                  <span className="absolute top-1.5 -left-[21px] size-2.5 rounded-full border-2 border-blanc bg-or" aria-hidden />
                  <p className={e.type === "note" ? "italic" : ""}>{e.message}</p>
                  <p className="text-xs text-taupe">{formatDateTime(e.created_at)}</p>
                </li>
              ))}
            </ol>
            <div className="mt-5 border-t border-sable pt-5">
              <NoteForm orderId={o.id} />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Prochaine étape">
            <div className="space-y-4">
              <LabelActions
                orderId={o.id}
                hasLabel={Boolean(o.provider_parcel_id)}
                canCreate={getShippingProvider().isConfigured() && ["payee", "en_preparation"].includes(o.status)}
                testMode={sendcloudTestMode()}
              />
              <StatusActions orderId={o.id} status={o.status} shippingMethod={o.shipping_method} />
            </div>
          </Card>
          <Card title="Paiement">
            <p className="text-sm leading-6">
              {paid ? `Payée le ${formatDateTime(o.paid_at)}` : "Non payée"}
              {o.stripe_payment_intent_id && (
                <>
                  <br />
                  <a href={`https://dashboard.stripe.com/payments/${o.stripe_payment_intent_id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4">
                    Voir dans Stripe <ExternalLink className="size-3" />
                  </a>
                </>
              )}
            </p>
          </Card>
          {paid && remaining > 0 && (
            <Card title="Remboursement">
              <RefundForm orderId={o.id} remainingCents={remaining} />
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
