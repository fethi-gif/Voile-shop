"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart/store";

/** Vide le panier une fois la commande payée, et rafraîchit tant que le paiement est en cours de confirmation. */
export function AfterPayment({ paid }: { paid: boolean }) {
  const clear = useCart((s) => s.clear);
  const router = useRouter();
  useEffect(() => {
    clear();
  }, [clear]);
  useEffect(() => {
    if (paid) return;
    const t = setInterval(() => router.refresh(), 3000);
    return () => clearInterval(t);
  }, [paid, router]);
  return null;
}
