import Link from "next/link";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { PeriodPicker } from "@/components/admin/period-picker";
import { SalesChart, type SalesPoint } from "@/components/admin/sales-chart";
import { AdminHeader, Card, EmptyState, StatusBadge, formatDate } from "@/components/admin/ui";
import { delta, resolvePeriod } from "@/lib/admin/periods";
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";

type Summary = { revenue_cents: number; orders_count: number; average_cents: number; new_customers: number };

/** Tuile chiffre clé : libellé, valeur, évolution vs période précédente. */
function StatTile({ label, value, change }: { label: string; value: string; change: number | null }) {
  const Icon = change == null || change === 0 ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="rounded-2xl border border-sable bg-blanc p-4 sm:p-5">
      <p className="text-sm text-taupe">{label}</p>
      <p className="mt-1 text-2xl font-semibold sm:text-3xl">{value}</p>
      <p className={cn("mt-1 flex items-center gap-1 text-xs", change == null || change === 0 ? "text-taupe" : change > 0 ? "text-succes" : "text-erreur")}>
        <Icon className="size-3.5" aria-hidden />
        {change == null ? "Pas de comparaison" : `${change > 0 ? "+" : ""}${change} % vs période précédente`}
      </p>
    </div>
  );
}

const dayLabel = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const monthLabel = new Intl.DateTimeFormat("fr-FR", { month: "short", year: "2-digit", timeZone: "UTC" });

/** Au-delà de 3 mois, les ventes sont regroupées par mois pour rester lisibles. */
function toPoints(series: { day: string; revenue_cents: number; orders_count: number }[]): SalesPoint[] {
  if (series.length <= 92) {
    return series.map((s) => ({ key: s.day, label: dayLabel.format(new Date(`${s.day}T00:00:00Z`)), revenueCents: Number(s.revenue_cents), orders: s.orders_count }));
  }
  const months = new Map<string, SalesPoint>();
  for (const s of series) {
    const key = s.day.slice(0, 7);
    const p = months.get(key) ?? { key, label: monthLabel.format(new Date(`${key}-01T00:00:00Z`)), revenueCents: 0, orders: 0 };
    p.revenueCents += Number(s.revenue_cents);
    p.orders += s.orders_count;
    months.set(key, p);
  }
  return [...months.values()];
}

export default async function DashboardPage({ searchParams }: PageProps<"/admin">) {
  const params = await searchParams;
  const one = (k: string) => (typeof params[k] === "string" ? (params[k] as string) : undefined);
  const range = resolvePeriod({ periode: one("periode"), du: one("du"), au: one("au") });
  const supabase = await createClient();
  const iso = (d: Date) => d.toISOString();

  const [current, previous, series, top, toPrepare, stock] = await Promise.all([
    supabase.rpc("admin_sales_summary", { p_from: iso(range.from), p_to: iso(range.to) }).single<Summary>(),
    supabase.rpc("admin_sales_summary", { p_from: iso(range.previousFrom), p_to: iso(range.previousTo) }).single<Summary>(),
    supabase.rpc("admin_sales_series", { p_from: iso(range.from), p_to: iso(range.to) }),
    supabase.rpc("admin_top_products", { p_from: iso(range.from), p_to: iso(range.to), p_limit: 5 }),
    supabase
      .from("orders")
      .select("id, order_number, customer_first_name, customer_last_name, total_cents, status, paid_at, shipping_method")
      .in("status", ["payee", "en_preparation"])
      .order("paid_at", { ascending: true })
      .limit(10),
    supabase
      .from("product_variants")
      .select("id, color_name, stock, low_stock_threshold, product:products(id, name)")
      .eq("is_active", true)
      .order("stock", { ascending: true })
      .limit(40),
  ]);

  const c = current.data ?? { revenue_cents: 0, orders_count: 0, average_cents: 0, new_customers: 0 };
  const p = previous.data ?? { revenue_cents: 0, orders_count: 0, average_cents: 0, new_customers: 0 };
  const lowStock = (stock.data ?? [])
    .filter((v) => v.stock <= v.low_stock_threshold)
    .map((v) => ({ ...v, product: v.product as unknown as { id: string; name: string } | null }));
  const prepareCount = toPrepare.data?.length ?? 0;

  return (
    <>
      <AdminHeader title="Tableau de bord" description="Vos ventes en un coup d'œil.">
        <PeriodPicker />
      </AdminHeader>

      {/* Commandes à préparer : mises en avant */}
      <Card
        title={prepareCount ? `${prepareCount} commande${prepareCount > 1 ? "s" : ""} à préparer` : "Aucune commande à préparer"}
        action={<Link href="/admin/commandes?statut=a-preparer" className="text-sm underline underline-offset-4">Tout voir</Link>}
        className={cn("mb-6", prepareCount > 0 && "border-or")}
      >
        {prepareCount ? (
          <ul className="divide-y divide-sable">
            {toPrepare.data!.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/commandes/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm hover:bg-creme/60">
                  <span className="font-medium">{o.order_number}</span>
                  <span className="flex-1">{o.customer_first_name} {o.customer_last_name}</span>
                  <span className="text-taupe">{formatDate(o.paid_at)}</span>
                  <StatusBadge status={o.status as OrderStatus} />
                  <span className="w-20 text-right font-medium">{formatPrice(o.total_cents / 100)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-taupe">Tout est expédié. 🎉</p>
        )}
      </Card>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatTile label="Chiffre d'affaires" value={formatPrice(c.revenue_cents / 100)} change={delta(c.revenue_cents, p.revenue_cents)} />
        <StatTile label="Ventes" value={String(c.orders_count)} change={delta(c.orders_count, p.orders_count)} />
        <StatTile label="Panier moyen" value={formatPrice(c.average_cents / 100)} change={delta(c.average_cents, p.average_cents)} />
        <StatTile label="Nouvelles clientes" value={String(c.new_customers)} change={delta(c.new_customers, p.new_customers)} />
      </div>

      <Card title="Évolution du chiffre d'affaires" className="mb-6">
        {series.data?.length ? <SalesChart points={toPoints(series.data)} /> : <EmptyState>Aucune donnée sur cette période.</EmptyState>}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Produits les plus vendus">
          {top.data?.length ? (
            <ol className="space-y-3 text-sm">
              {top.data.map((t: { product_id: string | null; product_name: string; quantity: number; revenue_cents: number }, i: number) => (
                <li key={t.product_id ?? i} className="flex items-center gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-creme text-xs font-medium">{i + 1}</span>
                  <span className="flex-1">{t.product_name}</span>
                  <span className="text-taupe">{t.quantity} vendu{t.quantity > 1 ? "s" : ""}</span>
                  <span className="w-20 text-right font-medium">{formatPrice(Number(t.revenue_cents) / 100)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState>Aucune vente sur cette période.</EmptyState>
          )}
        </Card>

        <Card title="Ruptures et stock faible">
          {lowStock.length ? (
            <ul className="space-y-2 text-sm">
              {lowStock.map((v) => (
                <li key={v.id}>
                  <Link href={`/admin/produits/${v.product?.id}`} className="flex items-center gap-3 rounded-lg py-1 hover:bg-creme/60">
                    <AlertTriangle className={cn("size-4 shrink-0", v.stock === 0 ? "text-erreur" : "text-or")} aria-hidden />
                    <span className="flex-1">{v.product?.name} — {v.color_name}</span>
                    <span className={cn("font-medium", v.stock === 0 && "text-erreur")}>{v.stock === 0 ? "Rupture" : `${v.stock} restant${v.stock > 1 ? "s" : ""}`}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-taupe">Tous les stocks sont au-dessus du seuil d&apos;alerte.</p>
          )}
        </Card>
      </div>
    </>
  );
}
