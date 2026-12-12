-- ════════════════════════════════════════════════════════════════════
--  Phase 5 — Espace créatrice : statistiques, clientes, remboursements
--  Toutes ces fonctions vérifient que la personne connectée est admin.
-- ════════════════════════════════════════════════════════════════════

-- Statuts qui comptent dans le chiffre d'affaires
create or replace function public.is_paid_status(s public.order_status)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select s in ('payee', 'en_preparation', 'expediee', 'livree', 'partiellement_remboursee');
$$;

create or replace function public.assert_admin()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Réservé aux administratrices' using errcode = '42501';
  end if;
end;
$$;

-- ── Remboursements ──────────────────────────────────────────────────
create table public.refunds (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references public.orders (id) on delete cascade,
  amount_cents      integer not null check (amount_cents > 0),
  reason            text,
  restocked         boolean not null default false,
  stripe_refund_id  text unique,
  created_by        uuid references public.profiles (id) on delete set null,
  created_at        timestamptz not null default now()
);
create index refunds_order_idx on public.refunds (order_id);
alter table public.refunds enable row level security;
grant select on public.refunds to authenticated;
grant all on public.refunds to service_role;
create policy "remboursements : admin" on public.refunds for select to authenticated using ((select public.is_admin()));

-- ── Chiffres clés sur une période ───────────────────────────────────
create or replace function public.admin_sales_summary(p_from timestamptz, p_to timestamptz)
returns table (revenue_cents bigint, orders_count integer, average_cents integer, new_customers integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.assert_admin();
  return query
  with paid as (
    select o.* from public.orders o
    where public.is_paid_status(o.status) and o.paid_at >= p_from and o.paid_at < p_to
  ), first_orders as (
    select lower(email) as email, min(paid_at) as first_paid
    from public.orders where public.is_paid_status(status) group by lower(email)
  )
  select
    coalesce(sum(paid.total_cents - paid.refunded_cents), 0)::bigint,
    count(*)::integer,
    coalesce(round(avg(paid.total_cents)), 0)::integer,
    (select count(*)::integer from first_orders f where f.first_paid >= p_from and f.first_paid < p_to)
  from paid;
end;
$$;

-- ── Évolution des ventes, jour par jour (heure de Paris) ────────────
create or replace function public.admin_sales_series(p_from timestamptz, p_to timestamptz)
returns table (day date, revenue_cents bigint, orders_count integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.assert_admin();
  return query
  with days as (
    select generate_series(
      (p_from at time zone 'Europe/Paris')::date,
      ((p_to - interval '1 second') at time zone 'Europe/Paris')::date,
      interval '1 day'
    )::date as d
  )
  select days.d,
    coalesce(sum(o.total_cents - o.refunded_cents), 0)::bigint,
    count(o.id)::integer
  from days
  left join public.orders o
    on public.is_paid_status(o.status)
   and (o.paid_at at time zone 'Europe/Paris')::date = days.d
  group by days.d
  order by days.d;
end;
$$;

-- ── Produits les plus vendus ────────────────────────────────────────
create or replace function public.admin_top_products(p_from timestamptz, p_to timestamptz, p_limit integer default 5)
returns table (product_id uuid, product_name text, quantity bigint, revenue_cents bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.assert_admin();
  return query
  select i.product_id, min(i.product_name), sum(i.quantity)::bigint, sum(i.line_total_cents)::bigint
  from public.order_items i
  join public.orders o on o.id = i.order_id
  where public.is_paid_status(o.status) and o.paid_at >= p_from and o.paid_at < p_to
  group by i.product_id
  order by 3 desc
  limit p_limit;
end;
$$;

-- ── Fiches clientes (comptes + clientes ayant commandé en invitée) ──
create or replace function public.admin_customers()
returns table (
  email text, first_name text, last_name text, phone text, city text, postal_code text,
  orders_count integer, total_spent_cents bigint, last_order_at timestamptz,
  has_account boolean, newsletter boolean, created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  perform public.assert_admin();
  return query
  with o as (
    select lower(email) as email,
      count(*) filter (where public.is_paid_status(status))::integer as orders_count,
      coalesce(sum(total_cents - refunded_cents) filter (where public.is_paid_status(status)), 0)::bigint as spent,
      max(paid_at) as last_order_at,
      min(created_at) as first_seen,
      (array_agg(customer_first_name order by created_at desc))[1] as first_name,
      (array_agg(customer_last_name order by created_at desc))[1] as last_name,
      (array_agg(customer_phone order by created_at desc))[1] as phone,
      (array_agg(shipping_address->>'city' order by created_at desc))[1] as city,
      (array_agg(shipping_address->>'postal_code' order by created_at desc))[1] as postal_code
    from public.orders
    where status <> 'en_attente_paiement'
    group by lower(email)
  ), p as (
    select lower(email) as email, first_name, last_name, phone, created_at from public.profiles
  ), emails as (
    select o.email from o union select p.email from p
  )
  select e.email,
    coalesce(p.first_name, o.first_name),
    coalesce(p.last_name, o.last_name),
    coalesce(p.phone, o.phone),
    o.city, o.postal_code,
    coalesce(o.orders_count, 0),
    coalesce(o.spent, 0),
    o.last_order_at,
    p.email is not null,
    exists (select 1 from public.newsletter_subscribers n where n.email = e.email and n.unsubscribed_at is null),
    least(coalesce(p.created_at, o.first_seen), coalesce(o.first_seen, p.created_at))
  from emails e
  left join o on o.email = e.email
  left join p on p.email = e.email
  order by o.last_order_at desc nulls last, 12 desc;
end;
$$;

-- ── Remboursement enregistré (appelé par le serveur après Stripe) ───
create or replace function public.record_refund(
  p_order uuid, p_amount_cents integer, p_reason text, p_restock boolean, p_stripe_refund_id text, p_admin uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
begin
  select * into o from public.orders where id = p_order for update;
  if not found then raise exception 'Commande introuvable'; end if;
  if p_amount_cents > o.total_cents - o.refunded_cents then
    raise exception 'Montant supérieur au reste remboursable';
  end if;

  insert into public.refunds (order_id, amount_cents, reason, restocked, stripe_refund_id, created_by)
  values (p_order, p_amount_cents, p_reason, p_restock, p_stripe_refund_id, p_admin);

  if p_restock then
    update public.product_variants v set stock = v.stock + i.quantity
      from public.order_items i where i.order_id = p_order and v.id = i.variant_id;
  end if;

  update public.orders set
    refunded_cents = refunded_cents + p_amount_cents,
    status = case when refunded_cents + p_amount_cents >= total_cents then 'remboursee'::public.order_status
                  else 'partiellement_remboursee'::public.order_status end
  where id = p_order;

  insert into public.order_events (order_id, type, message)
  values (p_order, 'remboursement',
    'Remboursement de ' || to_char(p_amount_cents / 100.0, 'FM999990.00') || ' €' ||
    coalesce(' — ' || nullif(p_reason, ''), '') || case when p_restock then ' (articles remis en stock)' else '' end);
end;
$$;

-- ── Note libre dans l'historique d'une commande ─────────────────────
create or replace function public.add_order_note(p_order uuid, p_message text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_admin();
  insert into public.order_events (order_id, type, message) values (p_order, 'note', left(p_message, 1000));
end;
$$;

-- ── Gestion des comptes admin ───────────────────────────────────────
create or replace function public.set_admin_role(p_email text, p_admin boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid;
begin
  perform public.assert_admin();
  select id into target from public.profiles where lower(email) = lower(p_email);
  if target is null then return false; end if;
  if not p_admin and target = auth.uid() then
    raise exception 'Vous ne pouvez pas retirer votre propre accès';
  end if;
  update public.profiles set role = case when p_admin then 'admin'::public.user_role else 'client'::public.user_role end
    where id = target;
  return true;
end;
$$;

revoke all on function public.assert_admin() from public, anon;
revoke all on function public.admin_sales_summary(timestamptz, timestamptz) from public, anon;
revoke all on function public.admin_sales_series(timestamptz, timestamptz) from public, anon;
revoke all on function public.admin_top_products(timestamptz, timestamptz, integer) from public, anon;
revoke all on function public.admin_customers() from public, anon;
revoke all on function public.add_order_note(uuid, text) from public, anon;
revoke all on function public.set_admin_role(text, boolean) from public, anon;
revoke all on function public.record_refund(uuid, integer, text, boolean, text, uuid) from public, anon, authenticated;
grant execute on function public.assert_admin() to authenticated;
grant execute on function public.admin_sales_summary(timestamptz, timestamptz) to authenticated;
grant execute on function public.admin_sales_series(timestamptz, timestamptz) to authenticated;
grant execute on function public.admin_top_products(timestamptz, timestamptz, integer) to authenticated;
grant execute on function public.admin_customers() to authenticated;
grant execute on function public.add_order_note(uuid, text) to authenticated;
grant execute on function public.set_admin_role(text, boolean) to authenticated;
grant execute on function public.record_refund(uuid, integer, text, boolean, text, uuid) to service_role;
