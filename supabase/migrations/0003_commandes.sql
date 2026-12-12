-- ════════════════════════════════════════════════════════════════════
--  Phase 4 — Commandes : réservation du stock, paiement, factures, historique
--  Ces fonctions ne sont appelables que par le serveur (clé secrète).
-- ════════════════════════════════════════════════════════════════════

alter table public.orders
  add column stock_reserved boolean not null default false,
  add column invoice_number text unique,
  add column invoiced_at timestamptz,
  add column cart_reminder_consent boolean not null default false;

-- ── Historique d'une commande (affiché dans l'admin) ────────────────
create table public.order_events (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders (id) on delete cascade,
  type        text not null,  -- 'statut', 'paiement', 'expedition', 'remboursement', 'note'…
  message     text not null,
  created_at  timestamptz not null default now()
);
create index order_events_order_idx on public.order_events (order_id, created_at);

alter table public.order_events enable row level security;
grant select on public.order_events to authenticated;
grant all on public.order_events to service_role;
create policy "historique : sa commande ou admin" on public.order_events
  for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id
                 and (o.user_id = (select auth.uid()) or (select public.is_admin()))));

-- Chaque changement de statut est noté automatiquement dans l'historique
create or replace function public.log_order_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.order_events (order_id, type, message) values (new.id, 'statut', 'Commande créée, en attente de paiement');
  elsif new.status is distinct from old.status then
    insert into public.order_events (order_id, type, message)
    values (new.id, 'statut', 'Statut : ' || replace(old.status::text, '_', ' ') || ' → ' || replace(new.status::text, '_', ' '));
  end if;
  return new;
end;
$$;

create trigger orders_log_status after insert or update of status on public.orders
  for each row execute function public.log_order_status();

-- ── Numérotation des factures : continue, sans trou (obligation légale) ──
-- Un compteur par année, verrouillé pendant l'attribution (pas de séquence :
-- une séquence peut « sauter » des numéros).
create table public.invoice_counters (
  year  integer primary key,
  last  integer not null default 0
);
alter table public.invoice_counters enable row level security;
grant all on public.invoice_counters to service_role;

-- ── Réserver le stock d'une commande (au moment de partir payer) ────
create or replace function public.reserve_order_stock(p_order uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  item record;
begin
  for item in
    select variant_id, quantity, product_name, color_name from public.order_items where order_id = p_order
  loop
    update public.product_variants
      set stock = stock - item.quantity
      where id = item.variant_id and stock >= item.quantity;
    if not found then
      raise exception 'stock_insuffisant:%', coalesce(item.product_name || ' (' || item.color_name || ')', 'article');
    end if;
  end loop;
  update public.orders set stock_reserved = true where id = p_order;
end;
$$;

-- ── Libérer le stock d'une commande non payée (paiement abandonné) ──
create or replace function public.release_order_stock(p_order uuid, p_reason text default 'Paiement non finalisé')
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
begin
  select * into o from public.orders where id = p_order for update;
  if not found or o.status <> 'en_attente_paiement' then
    return false;
  end if;
  if o.stock_reserved then
    update public.product_variants v
      set stock = v.stock + i.quantity
      from public.order_items i
      where i.order_id = p_order and v.id = i.variant_id;
  end if;
  update public.orders set status = 'annulee', stock_reserved = false where id = p_order;
  insert into public.order_events (order_id, type, message) values (p_order, 'paiement', p_reason);
  return true;
end;
$$;

-- ── Valider une commande payée (appelé par le webhook Stripe) ───────
-- Idempotent : si Stripe renvoie l'événement deux fois, rien n'est fait en double.
create or replace function public.mark_order_paid(p_order uuid, p_payment_intent text, p_amount_cents integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
  y integer := extract(year from now() at time zone 'Europe/Paris')::integer;
  n integer;
begin
  select * into o from public.orders where id = p_order for update;
  if not found or o.status <> 'en_attente_paiement' then
    return false;
  end if;
  if p_amount_cents <> o.total_cents then
    insert into public.order_events (order_id, type, message)
    values (p_order, 'paiement', 'Attention : montant payé (' || p_amount_cents || ' cts) différent du total attendu (' || o.total_cents || ' cts)');
  end if;

  -- Si la réservation avait été libérée entre-temps, on reprend le stock
  if not o.stock_reserved then
    update public.product_variants v
      set stock = greatest(v.stock - i.quantity, 0)
      from public.order_items i
      where i.order_id = p_order and v.id = i.variant_id;
  end if;

  insert into public.invoice_counters (year, last) values (y, 1)
    on conflict (year) do update set last = public.invoice_counters.last + 1
    returning last into n;

  update public.orders set
    status = 'payee',
    paid_at = now(),
    stock_reserved = false,
    stripe_payment_intent_id = p_payment_intent,
    invoice_number = 'F' || y || '-' || lpad(n::text, 5, '0'),
    invoiced_at = now()
  where id = p_order;

  -- Popularité des produits (tri « les plus populaires »)
  update public.products p
    set popularity = p.popularity + s.qty
    from (select product_id, sum(quantity) as qty from public.order_items where order_id = p_order group by product_id) s
    where p.id = s.product_id;

  insert into public.order_events (order_id, type, message) values (p_order, 'paiement', 'Paiement reçu par carte (Stripe)');
  return true;
end;
$$;

revoke all on function public.reserve_order_stock(uuid) from public, anon, authenticated;
revoke all on function public.release_order_stock(uuid, text) from public, anon, authenticated;
revoke all on function public.mark_order_paid(uuid, text, integer) from public, anon, authenticated;
revoke all on function public.log_order_status() from public, anon, authenticated;
grant execute on function public.reserve_order_stock(uuid) to service_role;
grant execute on function public.release_order_stock(uuid, text) to service_role;
grant execute on function public.mark_order_paid(uuid, text, integer) to service_role;
