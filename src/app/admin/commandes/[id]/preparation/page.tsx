import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PackingSlip, SLIP_SELECT, type SlipOrder } from "@/components/admin/packing-slip";
import { createClient } from "@/lib/supabase/server";
import { PrintButton } from "./print-button";

export const metadata: Metadata = { title: "Bon de préparation" };

export default async function PackingSlipPage({ params }: PageProps<"/admin/commandes/[id]/preparation">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: o } = await supabase.from("orders").select(SLIP_SELECT).eq("id", id).maybeSingle<SlipOrder>();
  if (!o) notFound();
  return (
    <>
      <div className="no-print mx-auto mb-6 flex max-w-2xl justify-end"><PrintButton /></div>
      <PackingSlip order={o} />
    </>
  );
}
