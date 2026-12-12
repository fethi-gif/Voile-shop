import { Lock, Package, RotateCcw, Truck } from "lucide-react";
import { getShopSettings } from "@/lib/shop-settings";
import { Container } from "@/components/ui/container";
import { formatPrice } from "@/lib/utils";

/** Bande de réassurance sous la bannière. */
export async function Reassurance() {
  const settings = await getShopSettings();
  const items = [
  { icon: Truck, title: "Livraison offerte", text: `dès ${formatPrice(settings.free_shipping_threshold_cents / 100)}` },
  { icon: Package, title: "Point relais", text: "ou à domicile" },
  { icon: RotateCcw, title: "14 jours", text: "pour changer d'avis" },
  { icon: Lock, title: "Paiement sécurisé", text: "CB, Apple Pay, Google Pay" },
];
  return (
    <Container className="grid grid-cols-2 gap-x-4 gap-y-6 border-b border-sable py-8 lg:grid-cols-4">
      {items.map(({ icon: Icon, title, text }) => (
        <div key={title} className="flex items-center gap-3">
          <Icon className="size-6 shrink-0 text-or" strokeWidth={1.25} aria-hidden />
          <div className="text-sm leading-5">
            <p className="font-medium">{title}</p>
            <p className="text-taupe">{text}</p>
          </div>
        </div>
      ))}
    </Container>
  );
}
