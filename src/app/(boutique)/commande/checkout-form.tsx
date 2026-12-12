"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Lock, Loader2 } from "lucide-react";
import { Checkbox, Field } from "@/components/forms/fields";
import { useHydrated } from "@/components/cart/use-hydrated";
import { ButtonLink } from "@/components/ui/button";
import { cartSubtotal, useCart } from "@/lib/cart/store";
import { productImageUrl } from "@/lib/images";
import { computeTotals, type PricingSettings, type ShippingMethod } from "@/lib/pricing";
import type { Address } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";
import { startCheckoutAction } from "./actions";
import { RelayPicker, type SelectedRelay } from "./relay-picker";

export type CheckoutUser = {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  addresses: Address[];
} | null;

const eur = (cents: number) => formatPrice(cents / 100);

/** Formulaire de commande : coordonnées, adresse, livraison, récapitulatif, paiement. */
export function CheckoutForm({
  user,
  settings,
  paymentEnabled,
  relayEnabled,
  cancelled,
}: {
  user: CheckoutUser;
  settings: PricingSettings;
  paymentEnabled: boolean;
  relayEnabled: boolean;
  cancelled: boolean;
}) {
  const hydrated = useHydrated();
  const { lines, sync } = useCart();
  const defaultAddress = user?.addresses.find((a) => a.is_default) ?? user?.addresses[0];
  const [addressId, setAddressId] = useState<string>(defaultAddress?.id ?? "new");
  const [method, setMethod] = useState<ShippingMethod>("colissimo");
  const [relay, setRelay] = useState<SelectedRelay | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-creme" />;
  if (!lines.length) {
    return (
      <div className="rounded-2xl bg-creme px-6 py-16 text-center">
        <p className="font-serif text-2xl">Votre panier est vide</p>
        <ButtonLink href="/boutique" className="mt-6">Découvrir la boutique</ButtonLink>
      </div>
    );
  }

  const selected = user?.addresses.find((a) => a.id === addressId);
  const totals = computeTotals(
    lines.map((l) => ({ unitPriceCents: l.priceCents, quantity: l.quantity })),
    method,
    settings,
  );
  const shippingPrice = (m: ShippingMethod) =>
    cartSubtotal(lines) >= settings.free_shipping_threshold_cents
      ? "Offerte"
      : eur(m === "colissimo" ? settings.colissimo_price_cents : settings.mondial_relay_price_cents);

  const submit = (formData: FormData) => {
    const get = (k: string) => String(formData.get(k) ?? "");
    setMessage(null);
    startTransition(async () => {
      const result = await startCheckoutAction({
        email: get("email"),
        first_name: get("first_name"),
        last_name: get("last_name"),
        phone: get("phone"),
        line1: get("line1"),
        line2: get("line2"),
        postal_code: get("postal_code"),
        city: get("city"),
        shipping_method: method,
        relay_point: method === "mondial_relay" ? relay : null,
        cart_reminder_consent: formData.get("cart_reminder_consent") === "on",
        accept_terms: (formData.get("accept_terms") === "on") as true,
        save_address: formData.get("save_address") === "on",
        lines: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
      });
      if (result.ok) {
        window.location.href = result.url; // page de paiement sécurisée Stripe
        return;
      }
      setErrors(result.errors ?? {});
      setMessage(result.message);
      if (result.unavailable?.length) {
        // Met le panier à jour avec le stock réel
        const { refreshCartAction } = await import("@/lib/cart/actions");
        sync(await refreshCartAction(lines.map((l) => l.variantId)));
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  // Valeurs de départ : adresse enregistrée choisie, sinon profil
  const initial = {
    first_name: selected?.first_name ?? user?.firstName ?? "",
    last_name: selected?.last_name ?? user?.lastName ?? "",
    phone: selected?.phone ?? user?.phone ?? "",
    line1: selected?.line1 ?? "",
    line2: selected?.line2 ?? "",
    postal_code: selected?.postal_code ?? "",
    city: selected?.city ?? "",
  };

  return (
    <form action={submit} noValidate className="grid gap-10 lg:grid-cols-[1fr_400px]">
      <div className="space-y-8">
        {cancelled && (
          <p role="status" className="rounded-xl bg-rose-pale px-4 py-3 text-sm">
            Le paiement a été interrompu : votre panier est intact, vous pouvez réessayer quand vous voulez.
          </p>
        )}
        {message && (
          <p role="alert" className="rounded-xl bg-erreur/10 px-4 py-3 text-sm text-erreur">{message}</p>
        )}
        {!paymentEnabled && (
          <p role="status" className="rounded-xl bg-creme px-4 py-3 text-sm">
            Le paiement en ligne sera activé très bientôt : vous pouvez déjà remplir vos informations.
          </p>
        )}

        {/* 1. Coordonnées */}
        <section className="space-y-4">
          <h2 className="text-2xl"><span className="text-or">1.</span> Vos coordonnées</h2>
          {!user && (
            <p className="text-sm text-taupe">
              Déjà cliente ?{" "}
              <Link href="/connexion?suivant=/commande" className="text-rose-fonce underline underline-offset-4">Connectez-vous</Link>{" "}
              pour retrouver vos adresses. Sinon, continuez en tant qu&apos;invitée.
            </p>
          )}
          <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={user?.email} error={errors.email} hint="Pour la confirmation et le suivi de votre commande." />
          <Checkbox name="cart_reminder_consent" label="M'envoyer un rappel par email si je n'ai pas finalisé ma commande." />
        </section>

        {/* 2. Adresse */}
        <section className="space-y-4">
          <h2 className="text-2xl"><span className="text-or">2.</span> Adresse de livraison</h2>
          {user && user.addresses.length > 0 && (
            <div className="space-y-2" role="radiogroup" aria-label="Adresse enregistrée">
              {user.addresses.map((a) => (
                <label key={a.id} className={cn("flex cursor-pointer gap-3 rounded-xl border p-4 text-sm", addressId === a.id ? "border-encre" : "border-sable-fonce")}>
                  <input type="radio" name="address_choice" checked={addressId === a.id} onChange={() => setAddressId(a.id)} className="mt-1 accent-rose-fonce" />
                  <span>
                    <strong className="font-medium">{a.label ?? `${a.first_name} ${a.last_name}`}</strong>
                    <br />
                    <span className="text-taupe">{a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.postal_code} {a.city}</span>
                  </span>
                </label>
              ))}
              <label className={cn("flex cursor-pointer gap-3 rounded-xl border p-4 text-sm", addressId === "new" ? "border-encre" : "border-sable-fonce")}>
                <input type="radio" name="address_choice" checked={addressId === "new"} onChange={() => setAddressId("new")} className="mt-1 accent-rose-fonce" />
                Utiliser une nouvelle adresse
              </label>
            </div>
          )}
          {/* key : recharge les champs quand on change d'adresse enregistrée */}
          <div key={addressId} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Prénom" name="first_name" autoComplete="given-name" required defaultValue={initial.first_name} error={errors.first_name} />
              <Field label="Nom" name="last_name" autoComplete="family-name" required defaultValue={initial.last_name} error={errors.last_name} />
            </div>
            <Field label="Adresse" name="line1" autoComplete="address-line1" required defaultValue={initial.line1} error={errors.line1} />
            <Field label="Complément (bâtiment, étage…)" name="line2" autoComplete="address-line2" defaultValue={initial.line2} error={errors.line2} />
            <div className="grid grid-cols-[2fr_3fr] gap-4">
              <Field label="Code postal" name="postal_code" inputMode="numeric" maxLength={5} autoComplete="postal-code" required defaultValue={initial.postal_code} error={errors.postal_code} />
              <Field label="Ville" name="city" autoComplete="address-level2" required defaultValue={initial.city} error={errors.city} />
            </div>
            <Field label="Téléphone" name="phone" type="tel" autoComplete="tel" required defaultValue={initial.phone} error={errors.phone} hint="Le transporteur vous préviendra par SMS." />
            <p className="text-xs text-taupe">Livraison en France métropolitaine uniquement.</p>
            {user && addressId === "new" && <Checkbox name="save_address" label="Enregistrer cette adresse dans mon compte" defaultChecked />}
          </div>
        </section>

        {/* 3. Livraison */}
        <section className="space-y-3">
          <h2 className="text-2xl"><span className="text-or">3.</span> Mode de livraison</h2>
          <label className={cn("flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm", method === "colissimo" ? "border-encre" : "border-sable-fonce")}>
            <input type="radio" name="shipping" checked={method === "colissimo"} onChange={() => setMethod("colissimo")} className="accent-rose-fonce" />
            <span className="flex-1">
              <strong className="font-medium">Colissimo — à domicile</strong>
              <br />
              <span className="text-taupe">2 à 3 jours ouvrés</span>
            </span>
            <span className="font-medium">{shippingPrice("colissimo")}</span>
          </label>
          {relayEnabled ? (
            <>
              <label className={cn("flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm", method === "mondial_relay" ? "border-encre" : "border-sable-fonce")}>
                <input type="radio" name="shipping" checked={method === "mondial_relay"} onChange={() => setMethod("mondial_relay")} className="accent-rose-fonce" />
                <span className="flex-1">
                  <strong className="font-medium">Mondial Relay — point relais</strong>
                  <br />
                  <span className="text-taupe">3 à 5 jours ouvrés, près de chez vous</span>
                </span>
                <span className="font-medium">{shippingPrice("mondial_relay")}</span>
              </label>
              {method === "mondial_relay" && (
                <RelayPicker defaultPostalCode={initial.postal_code} value={relay} onChange={setRelay} error={errors.relay_point} />
              )}
            </>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-dashed border-sable-fonce p-4 text-sm opacity-60" aria-disabled="true">
              <input type="radio" disabled className="accent-rose-fonce" aria-label="Mondial Relay (bientôt disponible)" />
              <span className="flex-1">
                <strong className="font-medium">Mondial Relay — point relais</strong>
                <br />
                <span className="text-taupe">Bientôt disponible</span>
              </span>
              <span className="font-medium">{shippingPrice("mondial_relay")}</span>
            </div>
          )}
        </section>
      </div>

      {/* Récapitulatif */}
      <aside className="h-fit space-y-5 rounded-2xl border border-sable p-5 lg:sticky lg:top-28">
        <h2 className="text-2xl">Récapitulatif</h2>
        <ul className="space-y-3">
          {lines.map((l) => (
            <li key={l.variantId} className="flex items-center gap-3 text-sm">
              <span className="relative block aspect-[4/5] w-12 shrink-0 overflow-hidden rounded-lg bg-creme">
                <Image src={productImageUrl(l.image)} alt="" fill sizes="48px" className="object-cover" />
                <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-encre text-[10px] text-blanc">{l.quantity}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{l.name}</span>
                <span className="text-xs text-taupe">{l.color}</span>
              </span>
              <span>{eur(l.priceCents * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-sable pt-4 text-sm">
          <div className="flex justify-between"><dt>Sous-total</dt><dd>{eur(totals.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Livraison</dt><dd>{totals.shipping ? eur(totals.shipping) : "Offerte"}</dd></div>
          <div className="flex justify-between border-t border-sable pt-3 text-base font-semibold"><dt>Total</dt><dd>{eur(totals.total)}</dd></div>
        </dl>
        <Checkbox
          name="accept_terms"
          error={errors.accept_terms}
          label={
            <>
              J&apos;accepte les <Link href="/legal/cgv" target="_blank" className="text-rose-fonce underline underline-offset-4">conditions générales de vente</Link> et j&apos;ai pris connaissance du <Link href="/legal/droit-de-retractation" target="_blank" className="text-rose-fonce underline underline-offset-4">droit de rétractation</Link>.
            </>
          }
        />
        <button
          type="submit"
          disabled={pending || !paymentEnabled}
          className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-encre text-[15px] font-medium text-blanc transition-colors hover:bg-rose-fonce disabled:opacity-50"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
          {pending ? "Redirection vers le paiement…" : `Payer ${eur(totals.total)}`}
        </button>
        <p className="text-center text-xs leading-5 text-taupe">
          Paiement sécurisé par Stripe : carte bancaire, Apple Pay, Google Pay. Nous n&apos;avons jamais accès à vos coordonnées bancaires.
        </p>
      </aside>
    </form>
  );
}
