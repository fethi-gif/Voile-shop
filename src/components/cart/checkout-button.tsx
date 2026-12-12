import { Lock } from "lucide-react";

/**
 * Bouton « Commander ». Le paiement Stripe est branché en phase 4 :
 * en attendant, le bouton est visible mais désactivé (rien de factice).
 */
export function CheckoutButton() {
  return (
    <div>
      <button
        type="button"
        disabled
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-encre text-sm font-medium text-blanc opacity-50"
      >
        <Lock className="size-4" /> Commander
      </button>
      <p className="mt-2 text-center text-xs text-taupe">Le paiement en ligne arrive très bientôt.</p>
    </div>
  );
}
