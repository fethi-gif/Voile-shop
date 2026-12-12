import { getCustomers } from "@/lib/admin/customers";
import { csvResponse, toCsv } from "@/lib/admin/csv";
import { getCurrentUser } from "@/lib/auth";

/** Export CSV de toutes les clientes (compta, emailing). */
export async function GET() {
  const user = await getCurrentUser();
  if (user?.profile?.role !== "admin") return new Response("Accès refusé", { status: 403 });
  const customers = await getCustomers();
  const csv = toCsv(
    ["Email", "Prénom", "Nom", "Téléphone", "Code postal", "Ville", "Nombre de commandes", "Total dépensé (€)", "Dernière commande", "Compte", "Newsletter"],
    customers.map((c) => [
      c.email, c.first_name, c.last_name, c.phone, c.postal_code, c.city, c.orders_count,
      (Number(c.total_spent_cents) / 100).toFixed(2).replace(".", ","),
      c.last_order_at ? c.last_order_at.slice(0, 10) : "", c.has_account ? "oui" : "non", c.newsletter ? "oui" : "non",
    ]),
  );
  return csvResponse("clientes.csv", csv);
}
