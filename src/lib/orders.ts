import type { OrderStatus } from "@/lib/types";

/** Libellés des statuts de commande, tels qu'affichés aux clientes. */
export const orderStatusLabels: Record<OrderStatus, string> = {
  en_attente_paiement: "En attente de paiement",
  payee: "Payée",
  en_preparation: "En préparation",
  expediee: "Expédiée",
  livree: "Livrée",
  annulee: "Annulée",
  remboursee: "Remboursée",
  partiellement_remboursee: "Partiellement remboursée",
};

/** Lien de suivi du colis chez le transporteur. */
export function trackingUrlFor(carrier: string, number: string) {
  const n = encodeURIComponent(number);
  return carrier === "mondial_relay"
    ? `https://www.mondialrelay.fr/suivi-de-colis/?NumeroExpedition=${n}`
    : `https://www.laposte.fr/outils/suivre-vos-envois?code=${n}`;
}
