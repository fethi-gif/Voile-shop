"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Field, FormMessage, SubmitButton } from "@/components/forms/fields";
import { cn } from "@/lib/utils";
import { magicLinkAction, signInAction } from "../actions";
import { GoogleButton, Separator } from "../google-button";

const linkErrors: Record<string, string> = {
  lien: "Ce lien n'est plus valide (il a peut-être déjà servi ou expiré). Connectez-vous ou demandez un nouveau lien.",
  google: "La connexion avec Google n'a pas abouti. Merci de réessayer.",
};

/** Formulaire de connexion : mot de passe OU lien magique, + Google. */
export function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("suivant") ?? "/compte/profil";
  const linkError = linkErrors[searchParams.get("erreur") ?? ""];
  const [mode, setMode] = useState<"password" | "magic">("password");
  const [passwordState, passwordAction] = useActionState(signInAction, null);
  const [magicState, magicAction] = useActionState(magicLinkAction, null);

  return (
    <>
      {linkError && (
        <p role="alert" className="mb-6 rounded-xl bg-erreur/10 px-4 py-3 text-sm text-erreur">
          {linkError}
        </p>
      )}

      <GoogleButton next={next} />
      <Separator />

      {/* Choix de la méthode */}
      <div role="tablist" aria-label="Méthode de connexion" className="mb-6 grid grid-cols-2 rounded-full bg-creme p-1 text-sm">
        {(
          [
            ["password", "Mot de passe"],
            ["magic", "Lien par email"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => setMode(value)}
            className={cn(
              "h-10 rounded-full transition-colors",
              mode === value ? "bg-blanc font-medium shadow-sm" : "text-taupe hover:text-encre",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "password" ? (
        <form action={passwordAction} className="space-y-4" noValidate>
          <input type="hidden" name="suivant" value={next} />
          <FormMessage state={passwordState} />
          <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={passwordState?.values?.email} error={passwordState?.errors?.email} />
          <Field
            label="Mot de passe"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            error={passwordState?.errors?.password}
          />
          <div className="text-right">
            <Link href="/mot-de-passe-oublie" className="text-sm text-rose-fonce underline underline-offset-4">
              Mot de passe oublié ?
            </Link>
          </div>
          <SubmitButton className="w-full">Se connecter</SubmitButton>
        </form>
      ) : (
        <form action={magicAction} className="space-y-4" noValidate>
          <input type="hidden" name="suivant" value={next} />
          <p className="text-sm leading-6 text-taupe">
            Recevez un lien de connexion par email : pas besoin de retenir un mot de passe.
          </p>
          <FormMessage state={magicState} />
          <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={magicState?.values?.email} error={magicState?.errors?.email} />
          <SubmitButton className="w-full">Recevoir mon lien</SubmitButton>
        </form>
      )}
    </>
  );
}
