import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { getCurrentUser } from "@/lib/auth";
import { getShopSettings } from "@/lib/shop-settings";
import { getShippingProvider } from "@/lib/shipping";
import { isPaymentConfigured } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import type { Address } from "@/lib/types";
import { CheckoutForm, type CheckoutUser } from "./checkout-form";

export const metadata: Metadata = { title: "Commande", robots: { index: false } };

export default function CheckoutPage(props: PageProps<"/commande">) {
  return (
    <Container className="py-10 sm:py-14">
      <h1 className="mb-8 text-4xl">Finaliser ma commande</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-creme" />}>
        <Checkout searchParams={props.searchParams} />
      </Suspense>
    </Container>
  );
}

async function Checkout({ searchParams }: Pick<PageProps<"/commande">, "searchParams">) {
  const [{ annule }, current, settings] = await Promise.all([searchParams, getCurrentUser(), getShopSettings()]);

  let user: CheckoutUser = null;
  if (current) {
    const supabase = await createClient();
    const { data: addresses } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", current.id)
      .order("is_default", { ascending: false })
      .returns<Address[]>();
    user = {
      email: current.email,
      firstName: current.profile?.first_name ?? "",
      lastName: current.profile?.last_name ?? "",
      phone: current.profile?.phone ?? "",
      addresses: addresses ?? [],
    };
  }

  return (
    <CheckoutForm
      user={user}
      settings={{
        free_shipping_threshold_cents: settings.free_shipping_threshold_cents,
        colissimo_price_cents: settings.colissimo_price_cents,
        mondial_relay_price_cents: settings.mondial_relay_price_cents,
      }}
      paymentEnabled={isPaymentConfigured()}
      relayEnabled={getShippingProvider().isConfigured()}
      cancelled={Boolean(annule)}
    />
  );
}
