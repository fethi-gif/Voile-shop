import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { orderStatusLabels } from "@/lib/orders";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { AccountHeading, AccountSkeleton } from "../ui";

export const metadata: Metadata = { title: "Mes commandes", robots: { index: false } };

export default function OrdersPage() {
  return (
    <>
      <AccountHeading title="Mes commandes" description="Suivez vos commandes et téléchargez vos factures." />
      <Suspense fallback={<AccountSkeleton />}>
        <OrdersList />
      </Suspense>
    </>
  );
}

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" });

async function OrdersList() {
  const user = await requireUser("/compte/commandes");
  const supabase = await createClient();
  // Rattache les commandes passées en invitée avec le même email (si l'email est confirmé)
  await supabase.rpc("claim_guest_orders");
  const { data: orders } = await supabase
    .from("orders")
    .select("id, order_number, status, total_cents, tracking_number, tracking_url, created_at")
    .eq("user_id", user.id)
    .neq("status", "en_attente_paiement")
    .order("created_at", { ascending: false })
    .returns<Order[]>();

  if (!orders?.length) {
    return (
      <div className="rounded-2xl bg-creme px-6 py-14 text-center">
        <p className="font-serif text-2xl">Aucune commande pour le moment</p>
        <p className="mt-2 text-sm text-taupe">Vos commandes apparaîtront ici, avec leur suivi.</p>
        <ButtonLink href="/boutique" className="mt-6">
          Découvrir la boutique
        </ButtonLink>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {orders.map((order) => (
        <li key={order.id} className="relative rounded-2xl border border-sable p-5 transition-colors hover:border-encre">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link href={`/compte/commandes/${order.id}`} className="font-medium after:absolute after:inset-0">
              Commande {order.order_number}
            </Link>
            <span className="rounded-full bg-creme px-3 py-1 text-xs">{orderStatusLabels[order.status]}</span>
          </div>
          <p className="mt-1 text-sm text-taupe">
            {dateFormatter.format(new Date(order.created_at))} · {formatPrice(order.total_cents / 100)}
          </p>
          {order.tracking_number && (
            <p className="mt-3 text-sm">
              Suivi :{" "}
              {order.tracking_url ? (
                <a href={order.tracking_url} target="_blank" rel="noopener noreferrer" className="relative z-10 text-rose-fonce underline underline-offset-4">
                  {order.tracking_number}
                </a>
              ) : (
                order.tracking_number
              )}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
