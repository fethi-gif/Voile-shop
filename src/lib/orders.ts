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
