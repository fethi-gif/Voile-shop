"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton, TextArea } from "@/components/forms/fields";
import { contactAction } from "./actions";

export function ContactForm() {
  const [state, action] = useActionState(contactAction, null);
  if (state?.ok) return <FormMessage state={state} />;

  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage state={state} />
      {/* Champ piège anti-spam, caché aux humains */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Ne pas remplir
          <input name="site_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Votre nom" name="name" autoComplete="name" required defaultValue={state?.values?.name} error={state?.errors?.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={state?.values?.email} error={state?.errors?.email} />
      </div>
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Field label="Sujet" name="subject" required defaultValue={state?.values?.subject} error={state?.errors?.subject} />
        <Field label="N° de commande" name="order_number" placeholder="CMD-001234" defaultValue={state?.values?.order_number} error={state?.errors?.order_number} />
      </div>
      <TextArea label="Message" name="message" required defaultValue={state?.values?.message} error={state?.errors?.message} />
      <p className="text-xs text-taupe">
        Vos informations servent uniquement à vous répondre. Voir notre politique de confidentialité.
      </p>
      <SubmitButton>Envoyer le message</SubmitButton>
    </form>
  );
}
