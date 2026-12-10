import { Lock, Package, RotateCcw, Truck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/container";
import { formatPrice } from "@/lib/utils";

const items = [
  { icon: Truck, title: "Livraison offerte", text: `dès ${formatPrice(siteConfig.shipping.freeShippingThreshold)}` },
  { icon: Package, title: "Point relais", text: "ou à domicile" },
  { icon: RotateCcw, title: "14 jours", text: "pour changer d'avis" },
  { icon: Lock, title: "Paiement sécurisé", text: "CB, Apple Pay, Google Pay" },
];

/** Bande de réassurance sous la bannière. */
export function Reassurance() {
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
