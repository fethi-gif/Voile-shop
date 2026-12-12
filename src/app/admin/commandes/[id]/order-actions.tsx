"use client";

import { useActionState } from "react";
import { Checkbox, Field, FormMessage, SubmitButton, TextArea } from "@/components/forms/fields";
import type { OrderStatus } from "@/lib/types";
import { addNoteAction, refundOrderAction, updateOrderStatusAction } from "../actions";

/** Boutons pour faire avancer la commande à l'étape suivante. */
export function StatusActions({ orderId, status, shippingMethod }: { orderId: string; status: OrderStatus; shippingMethod: string }) {
  const [state, action] = useActionState(updateOrderStatusAction, null);

  return (
    <div className="space-y-4">
      <FormMessage state={state} />
      {status === "payee" && (
        <form action={action}>
          <input type="hidden" name="order_id" value={orderId} />
          <input type="hidden" name="status" value="en_preparation" />
          <SubmitButton className="w-full">Commencer la préparation</SubmitButton>
        </form>
      )}
      {(status === "payee" || status === "en_preparation") && (
        <form action={action} className="space-y-3 rounded-xl bg-creme/60 p-4">
          <input type="hidden" name="order_id" value={orderId} />
          <input type="hidden" name="status" value="expediee" />
          <p className="text-sm font-medium">Colis remis au transporteur ?</p>
          <label className="block text-sm">
            <span className="mb-1.5 block">Transporteur</span>
            <select name="carrier" defaultValue={shippingMethod} className="h-11 w-full rounded-xl border border-sable-fonce bg-blanc px-3">
              <option value="colissimo">Colissimo</option>
              <option value="mondial_relay">Mondial Relay</option>
            </select>
          </label>
          <Field label="Numéro de suivi" name="tracking_number" required error={state?.errors?.tracking_number} hint="La création automatique des étiquettes arrive en phase 6." />
          <SubmitButton variant="secondary" className="w-full">Marquer comme expédiée</SubmitButton>
        </form>
      )}
      {status === "expediee" && (
        <form action={action}>
          <input type="hidden" name="order_id" value={orderId} />
          <input type="hidden" name="status" value="livree" />
          <SubmitButton className="w-full">Marquer comme livrée</SubmitButton>
        </form>
      )}
      {!["payee", "en_preparation", "expediee"].includes(status) && (
        <p className="text-sm text-taupe">Aucune action nécessaire pour cette commande.</p>
      )}
    </div>
  );
}

/** Remboursement total ou partiel. */
export function RefundForm({ orderId, remainingCents }: { orderId: string; remainingCents: number }) {
  const [state, action] = useActionState(refundOrderAction, null);
  const max = (remainingCents / 100).toFixed(2);
  return (
    <form
      action={action}
      className="space-y-3"
      onSubmit={(e) => {
        const amount = new FormData(e.currentTarget).get("amount");
        if (!window.confirm(`Confirmer le remboursement de ${amount} € ? Cette action est définitive.`)) e.preventDefault();
      }}
    >
      <FormMessage state={state} />
      <input type="hidden" name="order_id" value={orderId} />
      <Field label="Montant à rembourser (€)" name="amount" inputMode="decimal" required defaultValue={max.replace(".", ",")} hint={`Maximum : ${max.replace(".", ",")} € (remboursement total)`} error={state?.errors?.amount} />
      <Field label="Motif" name="reason" placeholder="Retour, article abîmé, geste commercial…" />
      <Checkbox name="restock" label="Remettre les articles en stock (retour reçu en bon état)" />
      <SubmitButton variant="secondary">Rembourser</SubmitButton>
    </form>
  );
}

export function NoteForm({ orderId }: { orderId: string }) {
  const [state, action] = useActionState(addNoteAction, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="order_id" value={orderId} />
      <TextArea label="Ajouter une note (visible uniquement par vous)" name="message" rows={2} className="[&_textarea]:min-h-20" error={state?.errors?.message} />
      <SubmitButton variant="secondary">Ajouter la note</SubmitButton>
    </form>
  );
}
