-- ════════════════════════════════════════════════════════════════════
--  Phase 6 — Expédition : étiquettes transporteur (Sendcloud ou autre)
-- ════════════════════════════════════════════════════════════════════
alter table public.orders
  add column carrier text,                       -- 'colissimo', 'mondial_relay'…
  add column shipping_provider text,             -- 'sendcloud' (ou 'boxtal' plus tard)
  add column provider_shipment_id text,
  add column provider_parcel_id text,
  add column label_created_at timestamptz;

create index orders_provider_parcel_idx on public.orders (provider_parcel_id) where provider_parcel_id is not null;
create index orders_tracking_idx on public.orders (tracking_number) where tracking_number is not null;
