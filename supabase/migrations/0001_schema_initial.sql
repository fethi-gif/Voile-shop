-- ════════════════════════════════════════════════════════════════════
--  BOUTIQUE DE VOILES — Schéma initial de la base de données (phase 2)
--
--  À exécuter UNE SEULE FOIS dans Supabase : menu « SQL Editor »,
--  « New query », coller tout ce fichier, puis « Run ».
--
--  Sécurité : chaque table a le Row Level Security (RLS) activé.
--  Une cliente ne voit que SES données ; seules les comptes « admin »
--  peuvent modifier le catalogue et voir toutes les commandes.
--  Les montants sont stockés en CENTIMES (ex. 1990 = 19,90 €) pour
--  éviter les erreurs d'arrondi.
-- ════════════════════════════════════════════════════════════════════

create extension if not exists unaccent with schema extensions;

-- ────────────────────────────────────────────────────────────────────
--  Fonctions utilitaires
-- ────────────────────────────────────────────────────────────────────

-- Met à jour automatiquement la colonne updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ────────────────────────────────────────────────────────────────────
--  PROFILS (une ligne par compte, créée automatiquement à l'inscription)
-- ────────────────────────────────────────────────────────────────────

create type public.user_role as enum ('client', 'admin');

create table public.profiles (
  id                      uuid primary key references auth.users (id) on delete cascade,
  email                   text not null,
  first_name              text check (char_length(first_name) <= 80),
  last_name               text check (char_length(last_name) <= 80),
  phone                   text check (char_length(phone) <= 30),
  role                    public.user_role not null default 'client',
  -- Consentements (RGPD) : tous désactivés par défaut
  newsletter_opt_in       boolean not null default false,
  cart_reminder_opt_in    boolean not null default false, -- relance de panier abandonné
  review_request_opt_in   boolean not null default true,  -- demande d'avis après livraison
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Est-ce que la personne connectée est administratrice ?
-- (SECURITY DEFINER : lit la table profiles sans boucler sur ses propres règles RLS)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- ────────────────────────────────────────────────────────────────────
--  NEWSLETTER
-- ────────────────────────────────────────────────────────────────────

create table public.newsletter_subscribers (
  id               uuid primary key default gen_random_uuid(),
  email            text not null unique check (email = lower(email) and char_length(email) <= 254),
  user_id          uuid references public.profiles (id) on delete set null,
  source           text not null default 'site', -- 'inscription', 'compte', 'pied-de-page'…
  subscribed_at    timestamptz not null default now(),
  unsubscribed_at  timestamptz
);

-- ────────────────────────────────────────────────────────────────────
--  Création automatique du profil à l'inscription
-- ────────────────────────────────────────────────────────────────────

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  wants_newsletter boolean := coalesce((meta ->> 'newsletter_opt_in')::boolean, false);
begin
  insert into public.profiles (id, email, first_name, last_name, newsletter_opt_in)
  values (
    new.id,
    lower(new.email),
    -- Inscription par formulaire : first_name / last_name ; par Google : given_name / family_name
    left(coalesce(meta ->> 'first_name', meta ->> 'given_name', split_part(meta ->> 'full_name', ' ', 1)), 80),
    left(coalesce(meta ->> 'last_name', meta ->> 'family_name'), 80),
    wants_newsletter
  );
  -- (l'inscription à la newsletter est faite par le déclencheur sur profiles)
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Garde l'email du profil à jour si la cliente change d'email
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles set email = lower(new.email) where id = new.id;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row execute function public.handle_user_email_change();

-- Synchronise la case « newsletter » du profil avec la liste des inscrites
create or replace function public.sync_newsletter_from_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.newsletter_opt_in then
    insert into public.newsletter_subscribers (email, user_id, source)
    values (new.email, new.id, case when tg_op = 'INSERT' then 'inscription' else 'compte' end)
    on conflict (email) do update
      set user_id = excluded.user_id, unsubscribed_at = null,
          subscribed_at = case when public.newsletter_subscribers.unsubscribed_at is null
                               then public.newsletter_subscribers.subscribed_at else now() end;
  elsif tg_op = 'UPDATE' and old.newsletter_opt_in then
    update public.newsletter_subscribers
      set unsubscribed_at = now()
      where email = new.email and unsubscribed_at is null;
  end if;
  return new;
end;
$$;

create trigger profiles_newsletter_sync
  after insert or update of newsletter_opt_in on public.profiles
  for each row execute function public.sync_newsletter_from_profile();

-- ────────────────────────────────────────────────────────────────────
--  ADRESSES (plusieurs par cliente, une par défaut)
-- ────────────────────────────────────────────────────────────────────

create table public.addresses (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  label        text check (char_length(label) <= 40),          -- « Maison », « Travail »…
  first_name   text not null check (char_length(first_name) between 1 and 80),
  last_name    text not null check (char_length(last_name) between 1 and 80),
  line1        text not null check (char_length(line1) between 1 and 120),
  line2        text check (char_length(line2) <= 120),
  postal_code  text not null check (postal_code ~ '^[0-9]{5}$'),
  city         text not null check (char_length(city) between 1 and 80),
  country      text not null default 'FR' check (country = 'FR'), -- livraison en France uniquement
  phone        text check (char_length(phone) <= 30),
  is_default   boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index addresses_user_id_idx on public.addresses (user_id);
-- Une seule adresse par défaut par cliente
create unique index addresses_one_default_per_user on public.addresses (user_id) where is_default;

create trigger addresses_updated_at before update on public.addresses
  for each row execute function public.set_updated_at();

-- Quand une adresse devient « par défaut », les autres ne le sont plus.
-- La première adresse enregistrée devient automatiquement l'adresse par défaut.
create or replace function public.handle_default_address()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT'
     and not exists (select 1 from public.addresses where user_id = new.user_id) then
    new.is_default := true;
  end if;
  if new.is_default then
    update public.addresses set is_default = false
      where user_id = new.user_id and id <> new.id and is_default;
  end if;
  return new;
end;
$$;

create trigger addresses_default before insert or update of is_default on public.addresses
  for each row execute function public.handle_default_address();

-- Si l'adresse par défaut est supprimée, la plus récente prend le relais
create or replace function public.reassign_default_address()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.is_default then
    update public.addresses set is_default = true
      where id = (select id from public.addresses where user_id = old.user_id
                  order by created_at desc limit 1);
  end if;
  return old;
end;
$$;

create trigger addresses_reassign_default after delete on public.addresses
  for each row execute function public.reassign_default_address();

-- ────────────────────────────────────────────────────────────────────
--  CATALOGUE : catégories, produits, variantes (couleurs), photos
-- ────────────────────────────────────────────────────────────────────

create table public.categories (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name         text not null check (char_length(name) between 1 and 80),
  description  text,
  image_path   text,
  position     integer not null default 0,
  is_visible   boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_updated_at();

create table public.products (
  id                      uuid primary key default gen_random_uuid(),
  slug                    text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name                    text not null check (char_length(name) between 1 and 120),
  description             text not null default '',
  category_id             uuid references public.categories (id) on delete set null,
  material                text,          -- « Jersey premium », « Mousseline de soie »…
  dimensions              text,          -- « 180 × 70 cm »
  care                    text,          -- conseils d'entretien
  price_cents             integer not null check (price_cents > 0),
  compare_at_price_cents  integer check (compare_at_price_cents is null or compare_at_price_cents > price_cents), -- prix barré
  is_visible              boolean not null default true,
  is_featured             boolean not null default false, -- mis en avant sur l'accueil
  is_demo                 boolean not null default false, -- donnée de démonstration (supprimable)
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

create index products_category_idx on public.products (category_id);
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

create table public.product_variants (
  id                   uuid primary key default gen_random_uuid(),
  product_id           uuid not null references public.products (id) on delete cascade,
  color_name           text not null check (char_length(color_name) between 1 and 60),
  color_hex            text not null default '#d8c6b2' check (color_hex ~ '^#[0-9a-fA-F]{6}$'),
  sku                  text not null unique check (char_length(sku) between 1 and 60),
  stock                integer not null default 0 check (stock >= 0),
  low_stock_threshold  integer not null default 3 check (low_stock_threshold >= 0),
  position             integer not null default 0,
  is_active            boolean not null default true,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index product_variants_product_idx on public.product_variants (product_id);
create trigger product_variants_updated_at before update on public.product_variants
  for each row execute function public.set_updated_at();

create table public.product_images (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete cascade,
  variant_id    uuid references public.product_variants (id) on delete set null, -- photo propre à une couleur
  storage_path  text not null,  -- chemin dans le bucket « produits », ou URL complète
  alt           text not null default '',
  position      integer not null default 0,
  created_at    timestamptz not null default now()
);

create index product_images_product_idx on public.product_images (product_id);

-- ────────────────────────────────────────────────────────────────────
--  FAVORIS
-- ────────────────────────────────────────────────────────────────────

create table public.favorites (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  product_id  uuid not null references public.products (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ────────────────────────────────────────────────────────────────────
--  COMMANDES (créées uniquement par le serveur après paiement Stripe — phase 4)
-- ────────────────────────────────────────────────────────────────────

create type public.order_status as enum (
  'en_attente_paiement', 'payee', 'en_preparation', 'expediee', 'livree',
  'annulee', 'remboursee', 'partiellement_remboursee'
);

create type public.shipping_method as enum ('colissimo', 'mondial_relay');

create sequence public.order_number_seq start 1001;

create table public.orders (
  id                          uuid primary key default gen_random_uuid(),
  order_number                text not null unique
                                default 'CMD-' || lpad(nextval('public.order_number_seq')::text, 6, '0'),
  -- La commande est conservée même si le compte est supprimé (obligation comptable)
  user_id                     uuid references public.profiles (id) on delete set null,
  email                       text not null,
  customer_first_name         text not null,
  customer_last_name          text not null,
  customer_phone              text,
  status                      public.order_status not null default 'en_attente_paiement',
  shipping_method             public.shipping_method not null,
  shipping_address            jsonb not null,   -- copie figée de l'adresse
  relay_point                 jsonb,            -- point Mondial Relay choisi
  subtotal_cents              integer not null check (subtotal_cents >= 0),
  discount_cents              integer not null default 0 check (discount_cents >= 0),
  shipping_cents              integer not null default 0 check (shipping_cents >= 0),
  total_cents                 integer not null check (total_cents >= 0),
  refunded_cents              integer not null default 0 check (refunded_cents >= 0),
  promo_code                  text,
  stripe_checkout_session_id  text unique,
  stripe_payment_intent_id    text,
  tracking_number             text,
  tracking_url                text,
  is_demo                     boolean not null default false,
  paid_at                     timestamptz,
  shipped_at                  timestamptz,
  delivered_at                timestamptz,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

create index orders_user_idx on public.orders (user_id);
create index orders_status_idx on public.orders (status);
create index orders_created_idx on public.orders (created_at desc);
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references public.orders (id) on delete cascade,
  product_id        uuid references public.products (id) on delete set null,
  variant_id        uuid references public.product_variants (id) on delete set null,
  -- Copies figées au moment de l'achat (le produit peut changer ensuite)
  product_name      text not null,
  color_name        text,
  sku               text,
  unit_price_cents  integer not null check (unit_price_cents >= 0),
  quantity          integer not null check (quantity > 0),
  line_total_cents  integer not null check (line_total_cents >= 0)
);

create index order_items_order_idx on public.order_items (order_id);

-- ────────────────────────────────────────────────────────────────────
--  MESSAGES DU FORMULAIRE DE CONTACT
-- ────────────────────────────────────────────────────────────────────

create table public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 100),
  email       text not null check (char_length(email) between 3 and 254),
  subject     text not null check (char_length(subject) between 1 and 150),
  message     text not null check (char_length(message) between 1 and 5000),
  order_number text check (char_length(order_number) <= 30),
  is_handled  boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ────────────────────────────────────────────────────────────────────
--  RÉGLAGES DE LA BOUTIQUE (une seule ligne, modifiable depuis l'admin)
-- ────────────────────────────────────────────────────────────────────

create table public.shop_settings (
  id                              smallint primary key default 1 check (id = 1),
  shop_name                       text not null default 'Atelier Voile',
  contact_email                   text,
  legal_name                      text,  -- nom / raison sociale
  siret                           text,
  vat_mode                        text not null default 'franchise' check (vat_mode in ('franchise', 'assujetti')),
  shipping_address                jsonb, -- adresse d'expédition des colis
  free_shipping_threshold_cents   integer not null default 4900 check (free_shipping_threshold_cents >= 0),
  colissimo_price_cents           integer not null default 690 check (colissimo_price_cents >= 0),
  mondial_relay_price_cents       integer not null default 450 check (mondial_relay_price_cents >= 0),
  updated_at                      timestamptz not null default now()
);

insert into public.shop_settings (id) values (1);
create trigger shop_settings_updated_at before update on public.shop_settings
  for each row execute function public.set_updated_at();

-- ════════════════════════════════════════════════════════════════════
--  SÉCURITÉ : Row Level Security + droits d'accès
-- ════════════════════════════════════════════════════════════════════

alter table public.profiles               enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.addresses              enable row level security;
alter table public.categories             enable row level security;
alter table public.products               enable row level security;
alter table public.product_variants       enable row level security;
alter table public.product_images         enable row level security;
alter table public.favorites              enable row level security;
alter table public.orders                 enable row level security;
alter table public.order_items            enable row level security;
alter table public.contact_messages       enable row level security;
alter table public.shop_settings          enable row level security;

-- Le serveur (clé secrète) a tous les droits ; il contourne le RLS.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- PROFILS : chacune lit et modifie le sien ; l'admin voit tout.
-- La colonne « role » n'est PAS modifiable par les clientes.
grant select on public.profiles to authenticated;
grant update (first_name, last_name, phone, newsletter_opt_in, cart_reminder_opt_in, review_request_opt_in)
  on public.profiles to authenticated;

create policy "profil : lecture du sien ou admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "profil : modification du sien" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- NEWSLETTER : seule l'admin consulte la liste (les inscriptions passent par des fonctions).
grant select on public.newsletter_subscribers to authenticated;
create policy "newsletter : admin" on public.newsletter_subscribers
  for select to authenticated using ((select public.is_admin()));

-- ADRESSES : uniquement les siennes.
grant select, insert, update, delete on public.addresses to authenticated;
create policy "adresses : les siennes" on public.addresses
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "adresses : lecture admin" on public.addresses
  for select to authenticated using ((select public.is_admin()));

-- CATALOGUE : lecture publique de ce qui est visible ; écriture réservée à l'admin.
grant select on public.categories, public.products, public.product_variants, public.product_images
  to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.product_variants, public.product_images
  to authenticated;

create policy "categories : lecture publique" on public.categories
  for select to anon, authenticated using (is_visible or (select public.is_admin()));
create policy "categories : gestion admin" on public.categories
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "produits : lecture publique" on public.products
  for select to anon, authenticated using (is_visible or (select public.is_admin()));
create policy "produits : gestion admin" on public.products
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "variantes : lecture publique" on public.product_variants
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and (p.is_visible or (select public.is_admin()))));
create policy "variantes : gestion admin" on public.product_variants
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "photos : lecture publique" on public.product_images
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and (p.is_visible or (select public.is_admin()))));
create policy "photos : gestion admin" on public.product_images
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- FAVORIS : uniquement les siens.
grant select, insert, delete on public.favorites to authenticated;
create policy "favoris : les siens" on public.favorites
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- COMMANDES : lecture des siennes ; tout le reste se fait côté serveur (clé secrète).
grant select on public.orders, public.order_items to authenticated;
grant update on public.orders to authenticated;
create policy "commandes : les siennes ou admin" on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "commandes : mise à jour admin" on public.orders
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "lignes de commande : les siennes ou admin" on public.order_items
  for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id
                 and (o.user_id = (select auth.uid()) or (select public.is_admin()))));

-- CONTACT : tout le monde peut envoyer un message ; seule l'admin les lit.
grant insert on public.contact_messages to anon, authenticated;
grant select, update on public.contact_messages to authenticated;
create policy "contact : envoi public" on public.contact_messages
  for insert to anon, authenticated with check (not is_handled);
create policy "contact : lecture admin" on public.contact_messages
  for select to authenticated using ((select public.is_admin()));
create policy "contact : traitement admin" on public.contact_messages
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- RÉGLAGES : lecture publique (frais de port…) ; modification admin.
grant select on public.shop_settings to anon, authenticated;
grant update on public.shop_settings to authenticated;
create policy "réglages : lecture publique" on public.shop_settings
  for select to anon, authenticated using (true);
create policy "réglages : modification admin" on public.shop_settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ════════════════════════════════════════════════════════════════════
--  FONCTIONS APPELÉES PAR LE SITE
-- ════════════════════════════════════════════════════════════════════

-- Suppression de son propre compte (RGPD). Les commandes sont conservées
-- sans lien vers le compte, car les factures doivent être gardées 10 ans.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Non connectée';
  end if;
  delete from public.newsletter_subscribers where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- is_admin est utilisée par les règles de sécurité
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Les fonctions internes ne doivent pas être appelables depuis le site
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.handle_user_email_change() from public, anon, authenticated;
revoke all on function public.sync_newsletter_from_profile() from public, anon, authenticated;

-- ════════════════════════════════════════════════════════════════════
--  STOCKAGE DES PHOTOS PRODUITS (bucket public en lecture, écriture admin)
-- ════════════════════════════════════════════════════════════════════

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produits', 'produits', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "photos produits : ajout admin" on storage.objects
  for insert to authenticated with check (bucket_id = 'produits' and (select public.is_admin()));
create policy "photos produits : modification admin" on storage.objects
  for update to authenticated using (bucket_id = 'produits' and (select public.is_admin()));
create policy "photos produits : suppression admin" on storage.objects
  for delete to authenticated using (bucket_id = 'produits' and (select public.is_admin()));

-- ════════════════════════════════════════════════════════════════════
--  CATÉGORIES DE DÉPART (modifiables ensuite depuis l'admin)
-- ════════════════════════════════════════════════════════════════════

insert into public.categories (slug, name, position) values
  ('jersey', 'Jersey', 1),
  ('mousseline', 'Mousseline', 2),
  ('soie-de-medine', 'Soie de Médine', 3),
  ('modal', 'Modal', 4),
  ('sous-voiles-bonnets', 'Sous-voiles & bonnets', 5),
  ('accessoires', 'Accessoires', 6),
  ('coffrets-cadeaux', 'Coffrets cadeaux', 7);
