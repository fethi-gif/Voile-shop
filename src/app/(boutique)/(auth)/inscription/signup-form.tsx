"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Checkbox, Field, FormMessage, SubmitButton } from "@/components/forms/fields";
import { signUpAction } from "../actions";

export function SignUpForm() {
  const [state, action] = useActionState(signUpAction, null);

  // Après l'envoi de l'email de confirmation, on n'affiche plus que le message
  if (state?.ok) {
    return (
      <div className="space-y-4 text-center">
        <p className="font-serif text-2xl">Vérifiez votre boîte mail ✉️</p>
        <FormMessage state={state} />
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Prénom" name="first_name" autoComplete="given-name" required defaultValue={state?.values?.first_name} error={state?.errors?.first_name} />
        <Field label="Nom" name="last_name" autoComplete="family-name" required defaultValue={state?.values?.last_name} error={state?.errors?.last_name} />
      </div>
      <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={state?.values?.email} error={state?.errors?.email} />
      <Field
        label="Mot de passe"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="8 caractères minimum, avec au moins une lettre et un chiffre."
        error={state?.errors?.password}
      />
      <Checkbox
        name="newsletter"
        label="Je souhaite recevoir la newsletter (nouveautés, offres). Désinscription possible à tout moment."
      />
      <Checkbox
        name="accept_terms"
        error={state?.errors?.accept_terms}
        label={
          <>
            J&apos;accepte les{" "}
            <Link href="/legal/cgv" target="_blank" className="text-rose-fonce underline underline-offset-4">
              conditions générales de vente
            </Link>{" "}
            et j&apos;ai lu la{" "}
            <Link href="/legal/politique-de-confidentialite" target="_blank" className="text-rose-fonce underline underline-offset-4">
              politique de confidentialité
            </Link>
            .
          </>
        }
      />
      <SubmitButton className="w-full">Créer mon compte</SubmitButton>
    </form>
  );
}
