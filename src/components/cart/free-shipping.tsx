import { Truck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/utils";

/** Barre « plus que X € pour la livraison offerte ». */
export function FreeShippingProgress({ subtotalCents }: { subtotalCents: number }) {
  const threshold = siteConfig.shipping.freeShippingThreshold * 100;
  const remaining = threshold - subtotalCents;
  const progress = Math.min(100, (subtotalCents / threshold) * 100);

  return (
    <div className="rounded-xl bg-creme p-3.5">
      <p className="flex items-center gap-2 text-sm">
        <Truck className="size-4 shrink-0 text-or" strokeWidth={1.5} aria-hidden />
        {remaining > 0 ? (
          <span>
            Plus que <strong className="font-semibold">{formatPrice(remaining / 100)}</strong> pour la livraison offerte
          </span>
        ) : (
          <span className="font-medium">La livraison vous est offerte 🎉</span>
        )}
      </p>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-sable" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Progression vers la livraison offerte">
        <div className="h-full rounded-full bg-rose-fonce transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
