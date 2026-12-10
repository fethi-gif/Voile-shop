import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/utils";

/** Petit bandeau en haut de page (livraison offerte). */
export function AnnouncementBar() {
  return (
    <div className="bg-encre px-4 py-2 text-center text-xs tracking-wide text-creme">
      Livraison offerte dès {formatPrice(siteConfig.shipping.freeShippingThreshold)} d&apos;achat
      · Expédition depuis la France
    </div>
  );
}
