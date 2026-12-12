import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { AdminHeader, EmptyState, formatDateTime } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { toggleMessageAction } from "./actions";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  const supabase = await createClient();
  const { data: messages } = await supabase.from("contact_messages").select("*").order("is_handled").order("created_at", { ascending: false }).limit(200);
  const todo = messages?.filter((m) => !m.is_handled).length ?? 0;

  return (
    <>
      <AdminHeader title="Messages" description={todo ? `${todo} message${todo > 1 ? "s" : ""} à traiter` : "Tous les messages sont traités."} />
      {!messages?.length ? (
        <EmptyState>Aucun message reçu via le formulaire de contact.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className={cn("rounded-2xl border bg-blanc p-5", m.is_handled ? "border-sable opacity-70" : "border-or")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{m.subject}</p>
                  <p className="text-sm text-taupe">
                    {m.name} · <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re : ${m.subject}`)}`} className="underline underline-offset-4">{m.email}</a>
                    {m.order_number && ` · commande ${m.order_number}`} · {formatDateTime(m.created_at)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re : ${m.subject}`)}`} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-encre px-3 text-sm hover:bg-encre hover:text-blanc">
                    <Mail className="size-4" /> Répondre
                  </a>
                  <form action={toggleMessageAction}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="handled" value={m.is_handled ? "0" : "1"} />
                    <button className="h-9 rounded-full bg-creme px-3 text-sm hover:bg-sable">{m.is_handled ? "Marquer à traiter" : "Marquer traité"}</button>
                  </form>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 whitespace-pre-line">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
