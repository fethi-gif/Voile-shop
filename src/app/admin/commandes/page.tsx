import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, EmptyState, StatusBadge, formatDate } from "@/components/admin/ui";
import { getShippingProvider } from "@/lib/shipping";
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";
import { BulkBar, BulkProvider, RowCheckbox, SelectAll } from "./bulk-bar";

export const metadata: Metadata = { title: "Commandes" };

const FILTERS: { value: string; label: string; statuses: OrderStatus[] }[] = [
  { value: "toutes", label: "Toutes", statuses: ["payee", "en_preparation", "expediee", "livree", "annulee", "remboursee", "partiellement_remboursee"] },
  { value: "a-preparer", label: "À préparer", statuses: ["payee"] },
  { value: "en-preparation", label: "En préparation", statuses: ["en_preparation"] },
  { value: "expediees", label: "Expédiées", statuses: ["expediee"] },
  { value: "livrees", label: "Livrées", statuses: ["livree"] },
  { value: "annulees", label: "Annulées / remboursées", statuses: ["annulee", "remboursee", "partiellement_remboursee"] },
  { value: "non-payees", label: "Paiements abandonnés", statuses: ["en_attente_paiement"] },
];

type Row = {
  id: string; order_number: string; customer_first_name: string; customer_last_name: string; email: string;
  total_cents: number; status: OrderStatus; created_at: string; shipping_method: string; is_demo: boolean; provider_parcel_id: string | null;
};

export default async function OrdersPage({ searchParams }: PageProps<"/admin/commandes">) {
  const params = await searchParams;
  const filter = FILTERS.find((f) => f.value === params.statut) ?? FILTERS[0];
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";

  const supabase = await createClient();
  let query = supabase
    .from("orders")
    .select("id, order_number, customer_first_name, customer_last_name, email, total_cents, status, created_at, shipping_method, is_demo, provider_parcel_id")
    .in("status", filter.statuses)
    .order("created_at", { ascending: false })
    .limit(100);
  if (q) {
    // Recherche par n° de commande, nom ou email (caractères spéciaux neutralisés)
    const safe = q.replace(/[%_,()]/g, " ");
    query = query.or(`order_number.ilike.%${safe}%,email.ilike.%${safe}%,customer_last_name.ilike.%${safe}%,customer_first_name.ilike.%${safe}%`);
  }
  const { data: orders } = await query.returns<Row[]>();

  const href = (statut: string) => `/admin/commandes?statut=${statut}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <>
      <AdminHeader title="Commandes" description="Suivez et préparez vos commandes." />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <nav aria-label="Filtrer par statut" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
          <ul className="flex gap-1.5">
            {FILTERS.map((f) => (
              <li key={f.value} className="shrink-0">
                <Link
                  href={href(f.value)}
                  aria-current={f.value === filter.value ? "page" : undefined}
                  className={cn("block rounded-full border px-3 py-1.5 text-sm whitespace-nowrap", f.value === filter.value ? "border-encre bg-encre text-blanc" : "border-sable-fonce bg-blanc hover:border-encre")}
                >
                  {f.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <form className="ml-auto w-full sm:w-72" role="search">
          <input type="hidden" name="statut" value={filter.value} />
          <label htmlFor="q" className="sr-only">Rechercher une commande</label>
          <input id="q" name="q" type="search" defaultValue={q} placeholder="N°, nom ou email…" className="h-10 w-full rounded-full border border-sable-fonce bg-blanc px-4 text-sm focus:border-encre focus:outline-none" />
        </form>
      </div>

      <BulkProvider>
      <BulkBar shippingEnabled={getShippingProvider().isConfigured()} />
      {!orders?.length ? (
        <EmptyState>Aucune commande{q ? ` pour « ${q} »` : " dans cette catégorie"}.</EmptyState>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-sable bg-blanc">
          <table className="w-full text-left text-sm">
            <thead className="hidden bg-creme/60 text-xs text-taupe sm:table-header-group">
              <tr>
                <th className="w-10 py-3 pl-4"><SelectAll ids={orders.map((o) => o.id)} /></th>
                <th className="px-4 py-3 font-medium">Commande</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="relative block border-t border-sable first:border-t-0 hover:bg-creme/40 sm:table-row">
                  <td className="absolute top-3 left-3 sm:static sm:table-cell sm:py-3 sm:pl-4">
                    <RowCheckbox id={o.id} label={o.order_number} />
                  </td>
                  <td className="block pt-3 pr-4 pl-10 sm:table-cell sm:px-4 sm:py-3">
                    <Link href={`/admin/commandes/${o.id}`} className="font-medium after:absolute after:inset-0">{o.order_number}</Link>
                    {o.is_demo && <span className="ml-2 rounded bg-sable px-1.5 py-0.5 text-[10px] text-taupe">démo</span>}
                    {o.provider_parcel_id && <span className="ml-2 rounded bg-[#e9efe6] px-1.5 py-0.5 text-[10px] text-succes">étiquette</span>}
                  </td>
                  <td className="block pr-4 pl-10 sm:table-cell sm:px-4 sm:py-3">
                    {o.customer_first_name} {o.customer_last_name}
                    <span className="block text-xs text-taupe">{o.email}</span>
                  </td>
                  <td className="inline-block pb-3 pl-10 text-taupe sm:pl-4 sm:table-cell sm:py-3">{formatDate(o.created_at)}</td>
                  <td className="inline-block px-1 pb-3 sm:table-cell sm:px-4 sm:py-3"><StatusBadge status={o.status} /></td>
                  <td className="absolute top-3 right-4 font-medium sm:static sm:table-cell sm:px-4 sm:py-3 sm:text-right">{formatPrice(o.total_cents / 100)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </BulkProvider>
    </>
  );
}
