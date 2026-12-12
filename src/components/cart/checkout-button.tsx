import Link from "next/link";
import { Lock } from "lucide-react";

/** Bouton « Commander » du panier → page de commande. */
export function CheckoutButton({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/commande"
      onClick={onNavigate}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-encre text-sm font-medium text-blanc transition-colors hover:bg-rose-fonce"
    >
      <Lock className="size-4" /> Commander
    </Link>
  );
}
