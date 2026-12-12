-- ════════════════════════════════════════════════════════════════════
--  DONNÉES DE DÉMONSTRATION — 10 clientes fictives et ~30 commandes sur 60 jours
--  (pour voir le tableau de bord fonctionner). is_demo = true partout :
--  supabase/purge-demo.sql les supprime. Aucun stock n'est modifié.
-- ════════════════════════════════════════════════════════════════════
do $$
declare
  clientes text[][] := array[
    ['Amina','Benali','amina.demo@exemple.fr','0611111111','Lyon','69003'],
    ['Sarah','Haddad','sarah.demo@exemple.fr','0622222222','Marseille','13005'],
    ['Inès','Martin','ines.demo@exemple.fr','0633333333','Lille','59000'],
    ['Yasmine','Diallo','yasmine.demo@exemple.fr','0644444444','Paris','75011'],
    ['Maryam','Ouali','maryam.demo@exemple.fr','0655555555','Toulouse','31000'],
    ['Leïla','Moreau','leila.demo@exemple.fr','0666666666','Nantes','44000'],
    ['Nour','Kaci','nour.demo@exemple.fr','0677777777','Strasbourg','67000'],
    ['Hajar','Petit','hajar.demo@exemple.fr','0688888888','Bordeaux','33000'],
    ['Salma','Traoré','salma.demo@exemple.fr','0699999999','Montpellier','34000'],
    ['Khadija','Roux','khadija.demo@exemple.fr','0610101010','Grenoble','38000']
  ];
  c text[];
  i integer;
  k integer;
  n_items integer;
  oid uuid;
  created timestamptz;
  st public.order_status;
  sub integer;
  ship integer;
  method public.shipping_method;
  v record;
  q integer;
begin
  for i in 1..30 loop
    c := array(select unnest(clientes[1 + (i * 7) % 10 : 1 + (i * 7) % 10][1:6]));
    -- Commandes réparties sur 60 jours, plus nombreuses récemment
    created := now() - make_interval(days => floor(power(random(), 1.6) * 60)::int, hours => floor(random() * 12)::int);
    st := case
      when created < now() - interval '10 days' then 'livree'
      when created < now() - interval '4 days' then 'expediee'
      when created < now() - interval '2 days' then 'en_preparation'
      else 'payee' end;
    if i = 7 then st := 'remboursee'; end if;
    method := case when i % 3 = 0 then 'mondial_relay' else 'colissimo' end;

    insert into public.orders (email, customer_first_name, customer_last_name, customer_phone, status,
      shipping_method, shipping_address, subtotal_cents, shipping_cents, total_cents, is_demo,
      paid_at, created_at, invoice_number, invoiced_at,
      tracking_number, shipped_at, delivered_at)
    values (c[3], c[1], c[2], c[4], 'en_attente_paiement', method,
      jsonb_build_object('first_name', c[1], 'last_name', c[2], 'line1', (10 + i) || ' rue des Lilas',
        'postal_code', c[6], 'city', c[5], 'country', 'FR', 'phone', c[4]),
      0, 0, 0, true, created, created, 'DEMO-' || lpad(i::text, 4, '0'), created,
      case when st in ('expediee', 'livree') then '6A' || lpad((123456 + i)::text, 11, '0') end,
      case when st in ('expediee', 'livree') then created + interval '1 day' end,
      case when st = 'livree' then created + interval '3 days' end)
    returning id into oid;

    sub := 0;
    n_items := 1 + (i % 3);
    for k in 1..n_items loop
      select pv.id, pv.product_id, pv.color_name, pv.sku, p.name, p.price_cents into v
      from public.product_variants pv join public.products p on p.id = pv.product_id
      where p.is_demo order by md5(pv.id::text || i || k) limit 1;
      q := 1 + ((i + k) % 4 = 0)::int;
      insert into public.order_items (order_id, product_id, variant_id, product_name, color_name, sku, unit_price_cents, quantity, line_total_cents)
      values (oid, v.product_id, v.id, v.name, v.color_name, v.sku, v.price_cents, q, v.price_cents * q);
      sub := sub + v.price_cents * q;
    end loop;

    ship := case when sub >= 4900 then 0 when method = 'colissimo' then 690 else 450 end;
    update public.orders set subtotal_cents = sub, shipping_cents = ship, total_cents = sub + ship,
      refunded_cents = case when st = 'remboursee' then sub + ship else 0 end, status = st
    where id = oid;
  end loop;
end $$;
