import { describe, expect, it } from "vitest";
import { computeTotals, shippingCost } from "@/lib/pricing";

const settings = { free_shipping_threshold_cents: 4900, colissimo_price_cents: 690, mondial_relay_price_cents: 450 };

describe("calcul du montant d'une commande", () => {
  it("additionne les articles et ajoute les frais de port", () => {
    const t = computeTotals([{ unitPriceCents: 1490, quantity: 2 }], "colissimo", settings);
    expect(t).toEqual({ subtotal: 2980, discount: 0, shipping: 690, total: 3670 });
  });

  it("applique le tarif Mondial Relay", () => {
    expect(shippingCost("mondial_relay", 1000, settings)).toBe(450);
  });

  it("offre la livraison à partir du seuil (inclus)", () => {
    const t = computeTotals([{ unitPriceCents: 4900, quantity: 1 }], "colissimo", settings);
    expect(t.shipping).toBe(0);
    expect(t.total).toBe(4900);
  });

  it("apprécie le seuil après remise", () => {
    const t = computeTotals([{ unitPriceCents: 5000, quantity: 1 }], "colissimo", settings, 500);
    expect(t).toEqual({ subtotal: 5000, discount: 500, shipping: 690, total: 5190 });
  });

  it("ne laisse jamais une remise dépasser le sous-total", () => {
    const t = computeTotals([{ unitPriceCents: 1000, quantity: 1 }], "mondial_relay", settings, 9999);
    expect(t.discount).toBe(1000);
    expect(t.total).toBe(450);
  });
});
