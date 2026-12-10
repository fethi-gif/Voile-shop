"use client";

import { useActionState } from "react";
import { Checkbox, Field, FormMessage, SubmitButton } from "@/components/forms/fields";
import type { Profile } from "@/lib/types";
import { deleteAccountAction, updatePreferencesAction } from "../actions";

export function PreferencesForm({ profile }: { profile: Profile | null }) {
  const [state, action] = useActionState(updatePreferencesAction, null);
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      <Checkbox
        name="newsletter_opt_in"
        defaultChecked={profile?.newsletter_opt_in}
        label={<><strong className="font-medium">Newsletter</strong> — nouveautés, collections et offres (1 à 2 emails par mois).</>}
      />
      <Checkbox
        name="cart_reminder_opt_in"
        defaultChecked={profile?.cart_reminder_opt_in}
        label={<><strong className="font-medium">Rappel de panier</strong> — un email si vous oubliez des articles dans votre panier.</>}
      />
      <Checkbox
        name="review_request_opt_in"
        defaultChecked={profile?.review_request_opt_in}
        label={<><strong className="font-medium">Demande d&apos;avis</strong> — un email quelques jours après la livraison pour donner votre avis.</>}
      />
      <p className="text-xs text-taupe">
        Les emails liés à vos commandes (confirmation, expédition) sont toujours envoyés.
      </p>
      <SubmitButton>Enregistrer mes préférences</SubmitButton>
    </form>
  );
}

export function DeleteAccountForm() {
  const [state, action] = useActionState(deleteAccountAction, null);
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      <p className="text-sm leading-6 text-taupe">
        Cette action est <strong className="text-encre">définitive</strong> : votre profil, vos adresses et vos
        favoris seront effacés. Vos commandes passées sont conservées de façon anonymisée, car la loi impose de
        garder les factures 10 ans.
      </p>
      <Field
        label="Pour confirmer, tapez SUPPRIMER"
        name="confirmation"
        required
        autoComplete="off"
        error={state?.errors?.confirmation}
      />
      <button
        type="submit"
        className="inline-flex h-11 items-center rounded-full border border-erreur px-6 text-sm font-medium text-erreur hover:bg-erreur hover:text-blanc"
      >
        Supprimer mon compte
      </button>
    </form>
  );
}
