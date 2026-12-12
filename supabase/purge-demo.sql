-- ════════════════════════════════════════════════════════════════════
--  SUPPRESSION DES DONNÉES DE DÉMONSTRATION — à exécuter AVANT l'ouverture
--  Supabase → SQL Editor → New query → coller → Run
--  Supprime uniquement ce qui est marqué is_demo = true (produits, commandes de test).
--  Vos vrais produits et vraies commandes ne sont PAS touchés.
-- ════════════════════════════════════════════════════════════════════
delete from public.orders where is_demo;
delete from public.products where is_demo;  -- supprime aussi leurs coloris, photos et favoris
