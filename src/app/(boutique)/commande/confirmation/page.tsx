import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, Clock } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatPrice } from "@/lib/utils";
import { AfterPayment } from "./clear-cart";

export const metadata: Metadata = { title: "Merci pour votre commande", robots: { index: false } };

export default function ConfirmationPage(props: PageProps<"/commande/confirmation">) {
  return (
    <Container className="max-w-2xl py-14">
      <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-creme" />}>
        <Confirmation searchParams={props.searchParams} />
      </Suspense>
    </Container>
  );
}

type OrderView = {
  order_number: string;
  status: string;
  email: string;
  customer_first_name: string;
  total_cents: number;
  shipping_cents: number;
  shipping_method: string;
  user_id: string | null;
  order_items: { product_name: string; color_name: string | null; quantity: number; line_total_cents: number }[];
};

async function Confirmation({ searchParams }: Pick<PageProps<"/commande/confirmation">, "searchParams">) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" && /^cs_[A-Za-z0-9_]+$/.test(session_id) ? session_id : null;

  // La référence de session Stripe est longue et impossible à deviner : elle sert de « clé » pour afficher la commande
  const { data: order } = sessionId
    ? await createAdminClient()
        .from("orders")
        .select("order_number, status, email, customer_first_name, total_cents, shipping_cents, shipping_method, user_id, order_items(product_name, color_name, quantity, line_total_cents)")
        .eq("stripe_checkout_session_id", sessionId)
        .maybeSingle<OrderView>()
    : { data: null };

  if (!order) {
    return (
      <div className="text-center">
        <h1 className="text-4xl">Commande introuvable</h1>
        <p className="mt-3 text-taupe">Si vous venez de payer, vérifiez votre boîte mail ou contactez-nous.</p>
        <ButtonLink href="/contact" className="mt-6">Nous contacter</ButtonLink>
      </div>
    );
  }

  const paid = order.status !== "en_attente_paiement" && order.status !== "annulee";

  return (
    <div>
      <AfterPayment paid={paid} />
      <div className="text-center">
        {paid ? (
          <CheckCircle2 className="mx-auto size-14 text-succes" strokeWidth={1.25} />
        ) : (
          <Clock className="mx-auto size-14 animate-pulse text-or" strokeWidth={1.25} />
        )}
        <h1 className="mt-4 text-4xl sm:text-5xl">
          {paid ? `Merci ${order.customer_first_name} !` : "Paiement en cours de confirmation…"}
        </h1>
        <p className="mt-3 text-[15px] text-taupe">
          {paid
            ? "Votre commande est confirmée. Nous la préparons avec soin et vous prévenons dès son expédition."
            : "Cela prend généralement quelques secondes, la page se met à jour toute seule."}
        </p>
        <p className="mt-4 inline-block rounded-full bg-creme px-4 py-2 text-sm">
          Commande <strong className="font-semibold">{order.order_number}</strong>
        </p>
      </div>

      <div className="mt-10 rounded-2xl border border-sable p-6">
        <ul className="divide-y divide-sable text-sm">
          {order.order_items.map((i, k) => (
            <li key={k} className="flex justify-between gap-4 py-3">
              <span>
                {i.quantity} × {i.product_name}
                {i.color_name && <span className="text-taupe"> — {i.color_name}</span>}
              </span>
              <span>{formatPrice(i.line_total_cents / 100)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 border-t border-sable pt-3 text-sm">
          <div className="flex justify-between"><dt>Livraison ({order.shipping_method === "colissimo" ? "Colissimo" : "Mondial Relay"})</dt><dd>{order.shipping_cents ? formatPrice(order.shipping_cents / 100) : "Offerte"}</dd></div>
          <div className="flex justify-between text-base font-semibold"><dt>Total payé</dt><dd>{formatPrice(order.total_cents / 100)}</dd></div>
        </dl>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {order.user_id ? (
          <ButtonLink href="/compte/commandes">Suivre ma commande</ButtonLink>
        ) : (
          <ButtonLink href="/inscription">Créer un compte pour suivre mes commandes</ButtonLink>
        )}
        <ButtonLink href="/boutique" variant="secondary">Continuer mes achats</ButtonLink>
      </div>
      <p className="mt-6 text-center text-xs text-taupe">
        Une question ? <Link href="/contact" className="underline underline-offset-4">Contactez-nous</Link> en indiquant votre numéro de commande.
      </p>
    </div>
  );
}
