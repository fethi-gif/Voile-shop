"use server";

import { invalid, keep, text } from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { contactSchema } from "@/lib/validations/account";

/** Enregistre un message du formulaire de contact (visible dans l'admin). */
export async function contactAction(_: FormState, formData: FormData): Promise<FormState> {
  // Piège à robots : ce champ est invisible pour les humains
  if (text(formData, "site_web")) return { ok: true, message: "Merci, votre message a bien été envoyé." };

  const parsed = contactSchema.safeParse({
    name: text(formData, "name"),
    email: text(formData, "email"),
    subject: text(formData, "subject"),
    order_number: text(formData, "order_number"),
    message: text(formData, "message"),
  });
  const values = keep(formData, ["name", "email", "subject", "order_number", "message"]);
  if (!parsed.success) return invalid(parsed.error, values);

  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert(parsed.data);
  if (error) return { ok: false, values, message: "Le message n'a pas pu être envoyé. Merci de réessayer ou de nous écrire par email." };

  return { ok: true, message: "Merci, votre message a bien été envoyé ! Nous vous répondons en général sous 48 h." };
}
