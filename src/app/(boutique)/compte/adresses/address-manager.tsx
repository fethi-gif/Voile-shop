"use client";

import { useActionState, useEffect, useState } from "react";
import { MapPin, Plus } from "lucide-react";
import { Checkbox, Field, FormMessage, SubmitButton } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import type { Address } from "@/lib/types";
import { deleteAddressAction, saveAddressAction, setDefaultAddressAction } from "../actions";

/** Formulaire d'ajout ou de modification d'une adresse. */
function AddressForm({ address, onDone }: { address?: Address; onDone: () => void }) {
  const [state, action] = useActionState(saveAddressAction, null);

  // Ferme le formulaire une fois l'adresse enregistrée
  useEffect(() => {
    if (state?.ok) onDone();
  }, [state, onDone]);

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-sable p-5 sm:p-7" noValidate>
      {address && <input type="hidden" name="id" value={address.id} />}
      <FormMessage state={state?.ok ? null : state} />
      <Field label="Nom de l'adresse" name="label" placeholder="Maison, Travail…" defaultValue={address?.label ?? ""} error={state?.errors?.label} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Prénom" name="first_name" autoComplete="given-name" required defaultValue={address?.first_name} error={state?.errors?.first_name} />
        <Field label="Nom" name="last_name" autoComplete="family-name" required defaultValue={address?.last_name} error={state?.errors?.last_name} />
      </div>
      <Field label="Adresse" name="line1" autoComplete="address-line1" required defaultValue={address?.line1} error={state?.errors?.line1} />
      <Field label="Complément (bâtiment, étage…)" name="line2" autoComplete="address-line2" defaultValue={address?.line2 ?? ""} error={state?.errors?.line2} />
      <div className="grid grid-cols-[2fr_3fr] gap-4">
        <Field label="Code postal" name="postal_code" inputMode="numeric" autoComplete="postal-code" maxLength={5} required defaultValue={address?.postal_code} error={state?.errors?.postal_code} />
        <Field label="Ville" name="city" autoComplete="address-level2" required defaultValue={address?.city} error={state?.errors?.city} />
      </div>
      <Field label="Téléphone" name="phone" type="tel" autoComplete="tel" defaultValue={address?.phone ?? ""} error={state?.errors?.phone} />
      <p className="text-xs text-taupe">Livraison en France métropolitaine uniquement.</p>
      <Checkbox name="is_default" label="Utiliser comme adresse par défaut" defaultChecked={address?.is_default} />
      <div className="flex flex-wrap gap-3">
        <SubmitButton>{address ? "Enregistrer" : "Ajouter l'adresse"}</SubmitButton>
        <Button type="button" variant="ghost" onClick={onDone}>
          Annuler
        </Button>
      </div>
    </form>
  );
}

export function AddressManager({ addresses }: { addresses: Address[] }) {
  // null = rien d'ouvert ; "new" = ajout ; sinon id de l'adresse modifiée
  const [editing, setEditing] = useState<string | null>(addresses.length === 0 ? "new" : null);
  const close = () => setEditing(null);

  return (
    <div className="space-y-4">
      {addresses.map((address) =>
        editing === address.id ? (
          <AddressForm key={address.id} address={address} onDone={close} />
        ) : (
          <article key={address.id} className="rounded-2xl border border-sable p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-or" strokeWidth={1.5} aria-hidden />
                <div className="text-sm leading-6">
                  {address.label && <p className="font-medium">{address.label}</p>}
                  <p>
                    {address.first_name} {address.last_name}
                  </p>
                  <p className="text-taupe">
                    {address.line1}
                    {address.line2 && <>, {address.line2}</>}
                    <br />
                    {address.postal_code} {address.city}
                    {address.phone && (
                      <>
                        <br />
                        {address.phone}
                      </>
                    )}
                  </p>
                </div>
              </div>
              {address.is_default && (
                <span className="shrink-0 rounded-full bg-rose-pale px-3 py-1 text-xs">Par défaut</span>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-sable pt-4 text-sm">
              <button type="button" onClick={() => setEditing(address.id)} className="underline underline-offset-4">
                Modifier
              </button>
              {!address.is_default && (
                <form action={setDefaultAddressAction}>
                  <input type="hidden" name="id" value={address.id} />
                  <button type="submit" className="underline underline-offset-4">
                    Définir par défaut
                  </button>
                </form>
              )}
              <form
                action={deleteAddressAction}
                onSubmit={(e) => {
                  if (!window.confirm("Supprimer cette adresse ?")) e.preventDefault();
                }}
              >
                <input type="hidden" name="id" value={address.id} />
                <button type="submit" className="text-erreur underline underline-offset-4">
                  Supprimer
                </button>
              </form>
            </div>
          </article>
        ),
      )}

      {editing === "new" ? (
        <AddressForm onDone={close} />
      ) : (
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-sable-fonce py-6 text-sm hover:bg-creme"
        >
          <Plus className="size-4" /> Ajouter une adresse
        </button>
      )}
    </div>
  );
}
