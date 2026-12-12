import crypto from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { estimateWeightKg } from "@/lib/shipping/provider";
import { sendcloud } from "@/lib/shipping/sendcloud";

describe("Sendcloud", () => {
  beforeAll(() => {
    process.env.SENDCLOUD_PUBLIC_KEY = "pub";
    process.env.SENDCLOUD_SECRET_KEY = "secret-de-test";
  });
  afterAll(() => {
    delete process.env.SENDCLOUD_PUBLIC_KEY;
    delete process.env.SENDCLOUD_SECRET_KEY;
  });

  const sign = (body: string, key = "secret-de-test") => crypto.createHmac("sha256", key).update(body).digest("hex");

  it("accepte une notification signée et détecte la livraison", async () => {
    const body = JSON.stringify({ action: "parcel_status_changed", parcel: { id: 42, tracking_number: "6A123", status: { id: 11, message: "Delivered" } } });
    const res = await sendcloud.parseWebhook(body, new Headers({ "Sendcloud-Signature": sign(body) }));
    expect(res).toEqual({ parcelId: "42", trackingNumber: "6A123", delivered: true, statusMessage: "Delivered" });
  });

  it("refuse une notification mal signée", async () => {
    const body = JSON.stringify({ action: "parcel_status_changed", parcel: { id: 42 } });
    expect(await sendcloud.parseWebhook(body, new Headers({ "Sendcloud-Signature": sign(body, "autre-cle") }))).toBeNull();
    expect(await sendcloud.parseWebhook(body, new Headers())).toBeNull();
  });

  it("estime le poids d'un colis", () => {
    expect(estimateWeightKg(1)).toBe(0.25);
    expect(estimateWeightKg(3)).toBe(0.55);
  });
});
