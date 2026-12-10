"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/forms/fields";
import { setNewPasswordAction } from "../actions";

export function NewPasswordForm() {
  const [state, action] = useActionState(setNewPasswordAction, null);
  return (
    <form action={action} className="max-w-md space-y-4" noValidate>
      <FormMessage state={state} />
      <Field label="Nouveau mot de passe" name="password" type="password" autoComplete="new-password" required hint="8 caractères minimum, avec au moins une lettre et un chiffre." error={state?.errors?.password} />
      <Field label="Confirmation" name="confirm" type="password" autoComplete="new-password" required error={state?.errors?.confirm} />
      <SubmitButton>Enregistrer</SubmitButton>
    </form>
  );
}
