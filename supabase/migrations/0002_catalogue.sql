-- ════════════════════════════════════════════════════════════════════
--  Phase 3 — Catalogue : familles de couleurs, popularité, recherche
-- ════════════════════════════════════════════════════════════════════

-- Famille de couleur (pour le filtre « couleur » : beige, rose, noir…)
alter table public.product_variants
  add column color_family text not null default 'beige'
    check (color_family in ('beige', 'blanc', 'noir', 'gris', 'marron', 'rose', 'rouge', 'bordeaux',
                            'orange', 'jaune', 'vert', 'bleu', 'violet', 'dore'));

create index product_variants_color_family_idx on public.product_variants (color_family);

-- Popularité (tri « les plus populaires ») : mise à jour à chaque vente à partir de la phase 4
alter table public.products add column popularity integer not null default 0;

-- Texte de recherche sans accents ni majuscules : nom, description, matière, catégorie, couleurs
alter table public.products add column search_text text not null default '';

create or replace function public.refresh_product_search_text(p_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.products p
  set search_text = lower(extensions.unaccent(concat_ws(' ',
        p.name, p.description, p.material,
        (select c.name from public.categories c where c.id = p.category_id),
        (select string_agg(v.color_name, ' ') from public.product_variants v where v.product_id = p.id)
      )))
  where p.id = p_id;
$$;

create or replace function public.products_search_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.refresh_product_search_text(new.id);
  return null;
end;
$$;

create trigger products_search_text
  after insert or update of name, description, material, category_id on public.products
  for each row execute function public.products_search_trigger();

create or replace function public.variants_search_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.refresh_product_search_text(coalesce(new.product_id, old.product_id));
  return null;
end;
$$;

create trigger variants_search_text
  after insert or update of color_name or delete on public.product_variants
  for each row execute function public.variants_search_trigger();

revoke all on function public.refresh_product_search_text(uuid) from public, anon, authenticated;
revoke all on function public.products_search_trigger() from public, anon, authenticated;
revoke all on function public.variants_search_trigger() from public, anon, authenticated;

create index products_visible_created_idx on public.products (is_visible, created_at desc);
