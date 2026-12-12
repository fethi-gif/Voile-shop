import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Mon panier", robots: { index: false } };

export default function CartPage() {
  return (
    <Container className="py-10 sm:py-14">
      <h1 className="mb-8 text-4xl">Mon panier</h1>
      <CartView />
    </Container>
  );
}
