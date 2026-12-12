import "server-only";
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { ShopSettings } from "@/lib/shop-settings";

/** Données nécessaires pour éditer une facture. */
export type InvoiceOrder = {
  order_number: string;
  invoice_number: string;
  invoiced_at: string;
  email: string;
  customer_first_name: string;
  customer_last_name: string;
  shipping_address: Record<string, string | null>;
  shipping_method: string;
  subtotal_cents: number;
  discount_cents: number;
  shipping_cents: number;
  total_cents: number;
  promo_code: string | null;
  order_items: { product_name: string; color_name: string | null; sku: string | null; unit_price_cents: number; quantity: number; line_total_cents: number }[];
};

const euro = (cents: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(cents / 100).replace(/ | /g, " ");
const date = (iso: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(new Date(iso));
const MISSING = "[À compléter dans l'espace créatrice]";

const s = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: "Helvetica", color: "#3b302a" },
  row: { flexDirection: "row", justifyContent: "space-between" },
  h1: { fontSize: 22, fontFamily: "Helvetica-Bold", marginBottom: 4 },
  muted: { color: "#6f625a" },
  block: { marginTop: 24 },
  label: { fontFamily: "Helvetica-Bold", marginBottom: 4 },
  tableHead: { flexDirection: "row", borderBottomWidth: 1, borderColor: "#d8c6b2", paddingBottom: 6, marginTop: 28, fontFamily: "Helvetica-Bold" },
  tableRow: { flexDirection: "row", borderBottomWidth: 0.5, borderColor: "#e9dccd", paddingVertical: 6 },
  cDesc: { flex: 1 },
  cQty: { width: 40, textAlign: "right" },
  cPrice: { width: 80, textAlign: "right" },
  totals: { marginTop: 12, marginLeft: "auto", width: 220 },
  totalLine: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  grand: { fontFamily: "Helvetica-Bold", fontSize: 12, borderTopWidth: 1, borderColor: "#d8c6b2", paddingTop: 6, marginTop: 4 },
  footer: { position: "absolute", bottom: 30, left: 40, right: 40, fontSize: 8, color: "#6f625a", textAlign: "center" },
});

function InvoiceDocument({ order, shop }: { order: InvoiceOrder; shop: ShopSettings }) {
  const a = order.shipping_address;
  const seller = shop.shipping_address;
  return (
    <Document title={`Facture ${order.invoice_number}`} author={shop.shop_name}>
      <Page size="A4" style={s.page}>
        <View style={s.row}>
          <View>
            <Text style={s.h1}>{shop.shop_name}</Text>
            <Text>{shop.legal_name ?? MISSING}</Text>
            <Text>{seller ? [seller.line1, `${seller.postal_code ?? ""} ${seller.city ?? ""}`].filter(Boolean).join(", ") : MISSING}</Text>
            <Text>SIRET : {shop.siret ?? MISSING}</Text>
            {shop.contact_email && <Text>{shop.contact_email}</Text>}
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.h1}>FACTURE</Text>
            <Text>N° {order.invoice_number}</Text>
            <Text style={s.muted}>Date : {date(order.invoiced_at)}</Text>
            <Text style={s.muted}>Commande : {order.order_number}</Text>
          </View>
        </View>

        <View style={[s.block, s.row]}>
          <View>
            <Text style={s.label}>Facturé à</Text>
            <Text>{order.customer_first_name} {order.customer_last_name}</Text>
            <Text>{a.line1}{a.line2 ? `, ${a.line2}` : ""}</Text>
            <Text>{a.postal_code} {a.city}, France</Text>
            <Text style={s.muted}>{order.email}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.label}>Paiement</Text>
            <Text>Carte bancaire (Stripe)</Text>
            <Text style={s.muted}>Payée le {date(order.invoiced_at)}</Text>
          </View>
        </View>

        <View style={s.tableHead}>
          <Text style={s.cDesc}>Désignation</Text>
          <Text style={s.cQty}>Qté</Text>
          <Text style={s.cPrice}>Prix unitaire</Text>
          <Text style={s.cPrice}>Total</Text>
        </View>
        {order.order_items.map((i, k) => (
          <View key={k} style={s.tableRow}>
            <Text style={s.cDesc}>
              {i.product_name}{i.color_name ? ` — ${i.color_name}` : ""}{i.sku ? `  (réf. ${i.sku})` : ""}
            </Text>
            <Text style={s.cQty}>{i.quantity}</Text>
            <Text style={s.cPrice}>{euro(i.unit_price_cents)}</Text>
            <Text style={s.cPrice}>{euro(i.line_total_cents)}</Text>
          </View>
        ))}

        <View style={s.totals}>
          <View style={s.totalLine}><Text>Sous-total</Text><Text>{euro(order.subtotal_cents)}</Text></View>
          {order.discount_cents > 0 && (
            <View style={s.totalLine}><Text>Remise{order.promo_code ? ` (${order.promo_code})` : ""}</Text><Text>-{euro(order.discount_cents)}</Text></View>
          )}
          <View style={s.totalLine}>
            <Text>Livraison ({order.shipping_method === "colissimo" ? "Colissimo" : "Mondial Relay"})</Text>
            <Text>{order.shipping_cents ? euro(order.shipping_cents) : "Offerte"}</Text>
          </View>
          <View style={[s.totalLine, s.grand]}><Text>Total TTC</Text><Text>{euro(order.total_cents)}</Text></View>
        </View>

        <View style={s.block}>
          {shop.vat_mode === "franchise" ? (
            <Text style={s.muted}>TVA non applicable, article 293 B du Code général des impôts.</Text>
          ) : (
            <Text style={s.muted}>Prix TTC, TVA incluse au taux en vigueur.</Text>
          )}
        </View>

        <Text style={s.footer} fixed>
          {shop.shop_name} — {shop.legal_name ?? ""} — SIRET {shop.siret ?? "—"} — Facture {order.invoice_number}
        </Text>
      </Page>
    </Document>
  );
}

/** Génère le PDF d'une facture. */
export function renderInvoicePdf(order: InvoiceOrder, shop: ShopSettings) {
  return renderToBuffer(<InvoiceDocument order={order} shop={shop} />);
}
