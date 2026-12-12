import { formatPrice } from "@/lib/utils";

/** Petit bandeau en haut de page (livraison offerte). */
export function AnnouncementBar({ freeShippingThresholdCents }: { freeShippingThresholdCents: number }) {
  return (
    <div className="bg-encre px-4 py-2 text-center text-xs tracking-wide text-creme">
      Livraison offerte dès {formatPrice(freeShippingThresholdCents / 100)} d&apos;achat
      · Expédition depuis la France
    </div>
  );
}
