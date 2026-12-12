import { csvResponse, toCsv } from "@/lib/admin/csv";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/** Export CSV des inscrites à la newsletter (désinscrites exclues). */
export async function GET() {
  const user = await getCurrentUser();
  if (user?.profile?.role !== "admin") return new Response("Accès refusé", { status: 403 });
  const supabase = await createClient();
  const { data } = await supabase
    .from("newsletter_subscribers")
    .select("email, source, subscribed_at")
    .is("unsubscribed_at", null)
    .order("subscribed_at", { ascending: false });
  const csv = toCsv(["Email", "Source", "Inscrite le"], (data ?? []).map((s) => [s.email, s.source, s.subscribed_at.slice(0, 10)]));
  return csvResponse("newsletter.csv", csv);
}
