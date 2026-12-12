import "server-only";
import { createClient } from "@/lib/supabase/server";

export type Customer = {
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  city: string | null;
  postal_code: string | null;
  orders_count: number;
  total_spent_cents: number;
  last_order_at: string | null;
  has_account: boolean;
  newsletter: boolean;
  created_at: string | null;
};

/** Toutes les clientes (comptes + commandes en invitée). Réservé à l'admin (vérifié en base). */
export async function getCustomers(search?: string): Promise<Customer[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_customers");
  if (error) throw new Error(error.message);
  const list = (data ?? []) as Customer[];
  if (!search) return list;
  const q = search.toLowerCase();
  return list.filter((c) =>
    [c.email, c.first_name, c.last_name, c.phone, c.city].some((v) => v?.toLowerCase().includes(q)),
  );
}
