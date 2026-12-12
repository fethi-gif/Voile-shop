import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { AdminHeader, EmptyState, formatDate } from "@/components/admin/ui";
import { getCustomers } from "@/lib/admin/customers";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Clientes" };

export default async function CustomersPage({ searchParams }: PageProps<"/admin/clientes">) {
  const { q } = await searchParams;
  const search = typeof q === "string" ? q.trim().slice(0, 80) : "";
  const customers = await getCustomers(search);

  return (
    <>
      <AdminHeader title="Clientes" description={`${customers.length} cliente${customers.length > 1 ? "s" : ""}${search ? ` pour « ${search} »` : ""}`}>
        {/* Téléchargements de fichiers : liens classiques, pas de navigation Next.js */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/admin/clientes/export" className="inline-flex h-10 items-center gap-2 rounded-full border border-encre px-4 text-sm font-medium hover:bg-encre hover:text-blanc">
          <Download className="size-4" /> Export CSV
        </a>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/admin/clientes/newsletter" className="inline-flex h-10 items-center gap-2 rounded-full border border-encre px-4 text-sm font-medium hover:bg-encre hover:text-blanc">
          <Download className="size-4" /> Inscrites newsletter
        </a>
      </AdminHeader>

      <form role="search" className="mb-4 max-w-sm">
        <label htmlFor="q" className="sr-only">Rechercher une cliente</label>
        <input id="q" name="q" type="search" defaultValue={search} placeholder="Nom, email, téléphone, ville…" className="h-10 w-full rounded-full border border-sable-fonce bg-blanc px-4 text-sm focus:border-encre focus:outline-none" />
      </form>

      {!customers.length ? (
        <EmptyState>Aucune cliente trouvée.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-sable bg-blanc">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-creme/60 text-xs text-taupe">
              <tr>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Téléphone</th>
                <th className="px-4 py-3 font-medium">Ville</th>
                <th className="px-4 py-3 text-right font-medium">Commandes</th>
                <th className="px-4 py-3 text-right font-medium">Total dépensé</th>
                <th className="px-4 py-3 font-medium">Dernière commande</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.email} className="relative border-t border-sable hover:bg-creme/40">
                  <td className="px-4 py-3">
                    <Link href={`/admin/clientes/${encodeURIComponent(c.email)}`} className="font-medium after:absolute after:inset-0">
                      {[c.first_name, c.last_name].filter(Boolean).join(" ") || "—"}
                    </Link>
                    <span className="block text-xs text-taupe">
                      {c.email}
                      {c.has_account && " · compte"}
                      {c.newsletter && " · newsletter"}
                    </span>
                  </td>
                  <td className="px-4 py-3">{c.phone ?? "—"}</td>
                  <td className="px-4 py-3">{c.city ?? "—"}</td>
                  <td className="px-4 py-3 text-right">{c.orders_count}</td>
                  <td className="px-4 py-3 text-right font-medium">{formatPrice(Number(c.total_spent_cents) / 100)}</td>
                  <td className="px-4 py-3 text-taupe">{formatDate(c.last_order_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
