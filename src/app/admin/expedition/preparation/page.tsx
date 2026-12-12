import type { Metadata } from "next";
import { z } from "zod";
import { PackingSlip, SLIP_SELECT, type SlipOrder } from "@/components/admin/packing-slip";
import { EmptyState } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import { PrintButton } from "../../commandes/[id]/preparation/print-button";

export const metadata: Metadata = { title: "Bons de préparation" };

/** Plusieurs bons de préparation, un par page à l'impression. */
export default async function BatchSlipsPage({ searchParams }: PageProps<"/admin/expedition/preparation">) {
  const { ids } = await searchParams;
  const parsed = z.array(z.uuid()).min(1).max(100).safeParse((typeof ids === "string" ? ids : "").split(",").filter(Boolean));
  if (!parsed.success) return <EmptyState>Aucune commande sélectionnée.</EmptyState>;
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select(SLIP_SELECT).in("id", parsed.data).order("created_at").returns<SlipOrder[]>();
  return (
    <>
      <div className="no-print mx-auto mb-6 flex max-w-2xl items-center justify-between">
        <p className="text-sm text-taupe">{data?.length ?? 0} bon{(data?.length ?? 0) > 1 ? "s" : ""} de préparation</p>
        <PrintButton />
      </div>
      <div className="space-y-6 print:space-y-0">
        {(data ?? []).map((o) => <PackingSlip key={o.order_number} order={o} />)}
      </div>
    </>
  );
}
