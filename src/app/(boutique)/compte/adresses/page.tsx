import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Address } from "@/lib/types";
import { AccountHeading, AccountSkeleton } from "../ui";
import { AddressManager } from "./address-manager";

export const metadata: Metadata = { title: "Mes adresses", robots: { index: false } };

export default function AddressesPage() {
  return (
    <>
      <AccountHeading title="Mes adresses" description="Enregistrez vos adresses pour commander plus vite." />
      <Suspense fallback={<AccountSkeleton />}>
        <Addresses />
      </Suspense>
    </>
  );
}

async function Addresses() {
  const user = await requireUser("/compte/adresses");
  const supabase = await createClient();
  const { data } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: true })
    .returns<Address[]>();
  return <AddressManager addresses={data ?? []} />;
}
