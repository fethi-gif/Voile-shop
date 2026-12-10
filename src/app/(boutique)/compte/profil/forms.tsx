"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/forms/fields";
import type { Profile } from "@/lib/types";
import { changeEmailAction, changePasswordAction, updateProfileAction } from "../actions";

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const [state, action] = useActionState(updateProfileAction, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Prénom" name="first_name" autoComplete="given-name" required defaultValue={profile?.first_name ?? ""} error={state?.errors?.first_name} />
        <Field label="Nom" name="last_name" autoComplete="family-name" required defaultValue={profile?.last_name ?? ""} error={state?.errors?.last_name} />
      </div>
      <Field
        label="Téléphone"
        name="phone"
        type="tel"
        autoComplete="tel"
        defaultValue={profile?.phone ?? ""}
        hint="Utile au transporteur en cas de souci de livraison."
        error={state?.errors?.phone}
      />
      <SubmitButton>Enregistrer</SubmitButton>
    </form>
  );
}

export function EmailForm({ email }: { email: string }) {
  const [state, action] = useActionState(changeEmailAction, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <Field label="Adresse email" name="email" type="email" autoComplete="email" required defaultValue={email} error={state?.errors?.email} />
      <SubmitButton variant="secondary">Changer d&apos;email</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePasswordAction, null);
  return (
    <form action={action} className="space-y-4" noValidate key={state?.ok ? "ok" : "form"}>
      <FormMessage state={state} />
      <Field label="Mot de passe actuel" name="current" type="password" autoComplete="current-password" required error={state?.errors?.current} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nouveau mot de passe" name="password" type="password" autoComplete="new-password" required hint="8 caractères min., lettres et chiffres." error={state?.errors?.password} />
        <Field label="Confirmation" name="confirm" type="password" autoComplete="new-password" required error={state?.errors?.confirm} />
      </div>
      <SubmitButton variant="secondary">Changer de mot de passe</SubmitButton>
    </form>
  );
}
