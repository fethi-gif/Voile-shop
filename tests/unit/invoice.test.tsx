import { describe, expect, it } from "vitest";
import { renderInvoicePdf } from "@/lib/pdf/invoice";

describe("facture PDF", () => {
  it("génère un vrai fichier PDF, même si les infos légales ne sont pas encore remplies", async () => {
    const pdf = await renderInvoicePdf(
      {
        order_number: "CMD-001001",
        invoice_number: "F2026-00001",
        invoiced_at: "2026-12-12T10:00:00Z",
        email: "cliente@exemple.fr",
        customer_first_name: "Amina",
        customer_last_name: "Benali",
        shipping_address: { line1: "1 rue des Lilas", line2: null, postal_code: "75011", city: "Paris" },
        shipping_method: "colissimo",
        subtotal_cents: 2980,
        discount_cents: 0,
        shipping_cents: 690,
        total_cents: 3670,
        promo_code: null,
        order_items: [{ product_name: "Jersey premium", color_name: "Rose poudré", sku: "JP-RP", unit_price_cents: 1490, quantity: 2, line_total_cents: 2980 }],
      },
      {
        shop_name: "Atelier Voile", contact_email: null, legal_name: null, siret: null, vat_mode: "franchise",
        shipping_address: null, free_shipping_threshold_cents: 4900, colissimo_price_cents: 690, mondial_relay_price_cents: 450,
      },
    );
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    expect(pdf.length).toBeGreaterThan(1000);
  });
});
