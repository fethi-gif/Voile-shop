import type { Metadata } from "next";
import { AdminHeader, Card } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import type { ShopSettings } from "@/lib/shop-settings";
import { AdminAccessForm, SettingsForm } from "./forms";

export const metadata: Metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const [{ data: settings }, { data: admins }] = await Promise.all([
    supabase.from("shop_settings").select("*").eq("id", 1).single<ShopSettings>(),
    supabase.from("profiles").select("email, first_name, last_name").eq("role", "admin").order("created_at"),
  ]);

  return (
    <>
      <AdminHeader title="Paramètres" />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        {settings && <SettingsForm settings={settings} />}
        <Card title="Comptes administratrices">
          <ul className="mb-5 space-y-1 text-sm">
            {admins?.map((a) => (
              <li key={a.email}>
                <span className="font-medium">{[a.first_name, a.last_name].filter(Boolean).join(" ") || a.email}</span>
                <span className="block text-xs text-taupe">{a.email}</span>
              </li>
            ))}
          </ul>
          <AdminAccessForm />
        </Card>
      </div>
    </>
  );
}
