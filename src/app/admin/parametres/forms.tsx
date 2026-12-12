"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/forms/fields";
import type { ShopSettings } from "@/lib/shop-settings";
import { saveSettingsAction, setAdminAction } from "./actions";

const euros = (c: number) => (c / 100).toFixed(2).replace(".", ",");

export function SettingsForm({ settings }: { settings: ShopSettings }) {
  const [state, action] = useActionState(saveSettingsAction, null);
  const e = state?.errors ?? {};
  const a = settings.shipping_address ?? {};
  return (
    <form action={action} className="space-y-6" noValidate>
      <FormMessage state={state} />
      <section className="space-y-4 rounded-2xl border border-sable bg-blanc p-5">
        <h2 className="font-serif text-xl">La boutique</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom de la boutique" name="shop_name" required defaultValue={settings.shop_name} error={e.shop_name} />
          <Field label="Email de contact" name="contact_email" type="email" defaultValue={settings.contact_email ?? ""} error={e.contact_email} />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-sable bg-blanc p-5">
        <h2 className="font-serif text-xl">Informations légales (factures)</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom légal (vous ou votre entreprise)" name="legal_name" defaultValue={settings.legal_name ?? ""} placeholder="Prénom Nom — EI" error={e.legal_name} />
          <Field label="SIRET" name="siret" inputMode="numeric" defaultValue={settings.siret ?? ""} placeholder="14 chiffres" error={e.siret} />
        </div>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium">TVA</span>
          <select name="vat_mode" defaultValue={settings.vat_mode} className="h-11 w-full rounded-xl border border-sable-fonce bg-blanc px-3 sm:w-auto">
            <option value="franchise">Franchise en base (micro-entreprise) : « TVA non applicable, art. 293 B du CGI »</option>
            <option value="assujetti">Assujettie à la TVA</option>
          </select>
        </label>
        <p className="text-sm font-medium">Adresse d&apos;expédition des colis</p>
        <Field label="Adresse" name="line1" defaultValue={a.line1 ?? ""} error={e.line1} />
        <div className="grid grid-cols-[2fr_3fr] gap-4">
          <Field label="Code postal" name="postal_code" inputMode="numeric" maxLength={5} defaultValue={a.postal_code ?? ""} error={e.postal_code} />
          <Field label="Ville" name="city" defaultValue={a.city ?? ""} error={e.city} />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-sable bg-blanc p-5">
        <h2 className="font-serif text-xl">Livraison</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Livraison offerte dès (€)" name="free_shipping_threshold_cents" inputMode="decimal" required defaultValue={euros(settings.free_shipping_threshold_cents)} error={e.free_shipping_threshold_cents} />
          <Field label="Colissimo domicile (€)" name="colissimo_price_cents" inputMode="decimal" required defaultValue={euros(settings.colissimo_price_cents)} error={e.colissimo_price_cents} />
          <Field label="Mondial Relay (€)" name="mondial_relay_price_cents" inputMode="decimal" required defaultValue={euros(settings.mondial_relay_price_cents)} error={e.mondial_relay_price_cents} />
        </div>
      </section>

      <SubmitButton>Enregistrer les réglages</SubmitButton>
    </form>
  );
}

export function AdminAccessForm() {
  const [state, action] = useActionState(setAdminAction, null);
  return (
    <form action={action} className="space-y-3" noValidate>
      <FormMessage state={state} />
      <Field label="Email du compte" name="email" type="email" required error={state?.errors?.email} hint="La personne doit avoir créé un compte sur le site." />
      <div className="flex flex-wrap gap-2">
        <button name="admin" value="1" className="h-10 rounded-full bg-encre px-4 text-sm font-medium text-blanc">Donner l&apos;accès</button>
        <button name="admin" value="0" className="h-10 rounded-full border border-erreur px-4 text-sm font-medium text-erreur">Retirer l&apos;accès</button>
      </div>
    </form>
  );
}
