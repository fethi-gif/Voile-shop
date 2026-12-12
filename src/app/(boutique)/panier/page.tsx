import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { getShopSettings } from "@/lib/shop-settings";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Mon panier", robots: { index: false } };

export default async function CartPage() {
  const s = await getShopSettings();
  return (
    <Container className="py-10 sm:py-14">
      <h1 className="mb-8 text-4xl">Mon panier</h1>
      <CartView settings={{ freeShippingThresholdCents: s.free_shipping_threshold_cents, mondialRelayPriceCents: s.mondial_relay_price_cents }} />
    </Container>
  );
}
