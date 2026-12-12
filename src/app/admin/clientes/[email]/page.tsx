import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { AdminHeader, Card, StatusBadge, formatDate } from "@/components/admin/ui";
import { getCustomers } from "@/lib/admin/customers";
import { createClient } from "@/lib/supabase/server";
import type { Address, OrderStatus } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Fiche cliente" };

export default async function CustomerPage({ params }: PageProps<"/admin/clientes/[email]">) {
  const email = decodeURIComponent((await params).email).toLowerCase();
  const customer = (await getCustomers()).find((c) => c.email === email);
  if (!customer) notFound();

  const supabase = await createClient();
  const [{ data: orders }, { data: profile }] = await Promise.all([
    supabase
      .from("orders")
      .select("id, order_number, status, total_cents, created_at")
      .eq("email", email)
      .neq("status", "en_attente_paiement")
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, created_at").eq("email", email).maybeSingle(),
  ]);
  const { data: addresses } = profile
    ? await supabase.from("addresses").select("*").eq("user_id", profile.id).returns<Address[]>()
    : { data: [] as Address[] };

  const name = [customer.first_name, customer.last_name].filter(Boolean).join(" ") || customer.email;

  return (
    <>
      <Link href="/admin/clientes" className="mb-4 inline-flex items-center gap-1 text-sm text-taupe hover:text-encre">
        <ChevronLeft className="size-4" /> Clientes
      </Link>
      <AdminHeader title={name} description={customer.has_account ? `Compte créé le ${formatDate(profile?.created_at ?? null)}` : "Commandes passées en invitée (pas de compte)"} />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Card><p className="text-sm text-taupe">Commandes</p><p className="text-2xl font-semibold">{customer.orders_count}</p></Card>
        <Card><p className="text-sm text-taupe">Total dépensé</p><p className="text-2xl font-semibold">{formatPrice(Number(customer.total_spent_cents) / 100)}</p></Card>
        <Card><p className="text-sm text-taupe">Panier moyen</p><p className="text-2xl font-semibold">{customer.orders_count ? formatPrice(Number(customer.total_spent_cents) / customer.orders_count / 100) : "—"}</p></Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card title="Historique des commandes">
          {orders?.length ? (
            <ul className="divide-y divide-sable text-sm">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/commandes/${o.id}`} className="flex flex-wrap items-center gap-3 py-3 hover:bg-creme/40">
                    <span className="font-medium">{o.order_number}</span>
                    <span className="flex-1 text-taupe">{formatDate(o.created_at)}</span>
                    <StatusBadge status={o.status as OrderStatus} />
                    <span className="w-20 text-right font-medium">{formatPrice(o.total_cents / 100)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-taupe">Aucune commande.</p>
          )}
        </Card>
        <div className="space-y-6">
          <Card title="Coordonnées">
            <p className="text-sm leading-6">
              <a href={`mailto:${customer.email}`} className="underline underline-offset-4">{customer.email}</a>
              {customer.phone && <><br /><a href={`tel:${customer.phone}`}>{customer.phone}</a></>}
              <br />
              <span className="text-taupe">Newsletter : {customer.newsletter ? "inscrite" : "non inscrite"}</span>
            </p>
          </Card>
          {addresses && addresses.length > 0 && (
            <Card title="Adresses enregistrées">
              <ul className="space-y-3 text-sm">
                {addresses.map((ad) => (
                  <li key={ad.id}>
                    {ad.is_default && <span className="text-xs text-or">Par défaut · </span>}
                    {ad.first_name} {ad.last_name}, {ad.line1}{ad.line2 ? `, ${ad.line2}` : ""}, {ad.postal_code} {ad.city}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
