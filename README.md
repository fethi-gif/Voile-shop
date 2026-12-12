# Boutique de voiles — site e-commerce

Site de vente en ligne de voiles (hijabs) : Next.js 16, TypeScript, Tailwind CSS 4.
Supabase, Stripe, Sendcloud et Resend seront branchés au fil des phases.

> Le nom de la marque est **provisoire** (« Atelier Voile »). Pour le changer, modifiez
> uniquement `name` dans `src/config/site.ts`.

## 1. Installer le projet sur votre ordinateur

Prérequis : [Node.js](https://nodejs.org) version 20 ou plus récente.

```bash
npm install                 # installe les dépendances (une seule fois)
npm run dev                 # lance le site
```

Ouvrez ensuite http://localhost:3000 dans votre navigateur.

## 2. Modifier ce qui est simple à modifier

| Je veux changer… | Fichier |
| --- | --- |
| Le nom de la marque, les liens Instagram/TikTok, l'email de contact | `src/config/site.ts` |
| Le logo (texte → image) | déposer l'image dans `public/`, puis renseigner `logo` dans `src/config/site.ts` |
| Les couleurs ou les polices | bloc `@theme` en haut de `src/app/globals.css` |
| Les textes des pages d'info (histoire, FAQ, guide…) | `src/content/pages/*.md` |
| Les pages légales (à compléter avant la mise en ligne !) | `src/content/legal/*.md` |

Les textes et réglages deviendront modifiables depuis l'espace créatrice (`/admin`) dans
les phases suivantes.

## 3. Base de données Supabase

Le projet Supabase s'appelle `voile-shop`. Son adresse et sa clé publique sont dans le
fichier `.env` (valeurs publiques, sans risque). Les clés **secrètes** (phases suivantes)
iront dans `.env.local` sur l'ordinateur et dans les réglages de Vercel — voir `.env.example`.

**Installer la base** (déjà fait, une seule fois) : Supabase → *SQL Editor* → *New query* →
coller le contenu de `supabase/migrations/0001_schema_initial.sql` → *Run*.
Les fichiers suivants de ce dossier (`0002_…`, `0003_…`) s'exécutent de la même façon, dans l'ordre.

**Donner le rôle « admin »** (accès à `/admin`) à un compte déjà créé sur le site :
dans *SQL Editor*, exécuter (en remplaçant l'email) :

```sql
update public.profiles set role = 'admin' where email = 'votre-email@exemple.fr';
```

**Réglages d'authentification** (Supabase → *Authentication* → *URL Configuration*) :
- *Site URL* : `http://localhost:3000` pendant les essais, puis l'adresse du site une fois en ligne.
- *Redirect URLs* : ajouter `http://localhost:3000/**` (et plus tard `https://votre-domaine.fr/**`).

> ⚠️ **Emails** : tant que l'envoi d'emails par Resend n'est pas branché (phase 7), Supabase
> utilise un service de test qui n'envoie les emails de confirmation **qu'aux membres du
> projet Supabase** et seulement quelques-uns par heure. Pour vos essais, inscrivez-vous avec
> l'email de votre compte Supabase.

> **Connexion Google** : le bouton est en place, mais il faut créer un identifiant OAuth chez
> Google puis l'activer dans Supabase (*Authentication* → *Sign In / Providers* → *Google*).
> La marche à suivre sera détaillée avant la mise en ligne.

**Données de démonstration** : 12 produits fictifs (photos provisoires dans `public/demo`).
Pour les regénérer : `node scripts/generate-demo.mjs` puis exécuter `supabase/seed/demo_products.sql`.
**Avant l'ouverture**, exécuter `supabase/purge-demo.sql` dans le SQL Editor pour les supprimer
(seules les données marquées « démo » sont effacées).

## 4. Paiement (Stripe)

Les clés **secrètes** se rangent dans Vercel → *Settings* → *Environment Variables* (jamais dans le code) :

| Variable | Où la trouver |
| --- | --- |
| `STRIPE_SECRET_KEY` | Stripe → Développeurs → Clés API (`sk_test_…` ou, mieux, une clé restreinte `rk_test_…`) |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → Secret keys (`sb_secret_…`) |
| `STRIPE_WEBHOOK_SECRET` | Stripe → Développeurs → Webhooks → votre point de terminaison (`whsec_…`) |

**Webhook Stripe** (obligatoire : c'est lui qui valide les commandes payées) :
adresse `https://<votre-site>/api/webhooks/stripe`, événements `checkout.session.completed`,
`checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`.

Fonctionnement : à la validation du panier, la commande est créée et le stock **réservé 30 minutes** ;
la cliente paie sur la page sécurisée Stripe ; le webhook marque la commande « Payée » et lui attribue
un **numéro de facture continu** (F2026-00001…). Sans paiement, le stock est libéré automatiquement.

Carte de test : `4242 4242 4242 4242`, date future quelconque, CVC quelconque.

## 5. Espace créatrice (`/admin`)

Accessible aux comptes « admin » (lien « Espace créatrice » dans le menu du compte).
- **Tableau de bord** : chiffre d'affaires, ventes, panier moyen, nouvelles clientes (comparés à la période précédente), graphique, meilleures ventes, ruptures de stock, commandes à préparer.
- **Commandes** : filtres par statut, recherche, préparation → expédition (n° de suivi) → livraison, remboursement total ou partiel (Stripe), bon de préparation imprimable, facture PDF, notes.
- **Clientes** : liste, fiche avec historique, export CSV, export des inscrites à la newsletter.
- **Produits** : création/modification, coloris avec stock et SKU, photos par glisser-déposer, visibilité et mise en avant.
- **Catégories**, **Messages** (formulaire de contact), **Paramètres** (infos légales des factures, frais de port, comptes admin).

Données de démonstration : `supabase/seed/demo_orders.sql` (10 clientes et ~30 commandes fictives).

### Expédition (Sendcloud)

- Variables Vercel : `SENDCLOUD_PUBLIC_KEY`, `SENDCLOUD_SECRET_KEY` (voir `.env.example`).
- Sendcloud → intégration API : activer les **points relais** avec le transporteur **Mondial Relay**,
  cocher « Webhook » et indiquer `https://<votre-site>/api/webhooks/sendcloud`.
- Admin → **Paramètres** : renseigner l'adresse d'expédition (obligatoire pour créer une étiquette).
- **Mode test** par défaut (`SENDCLOUD_TEST_MODE` absent) : étiquettes gratuites mais non valables.
  Le jour de l'ouverture, ajouter `SENDCLOUD_TEST_MODE=false` dans Vercel.
- Dans l'admin : bouton « Créer l'étiquette » sur une commande, ou sélection de plusieurs commandes
  → créer les étiquettes, imprimer en A4 ou 10×15 (un seul PDF), bons de préparation.
- Le code passe par `src/lib/shipping/provider.ts` : pour changer de prestataire (Boxtal…),
  écrire une nouvelle implémentation de cette interface et définir `SHIPPING_PROVIDER`.

## 6. Commandes utiles

| Commande | Rôle |
| --- | --- |
| `npm run dev` | lance le site en développement |
| `npm run build` | vérifie que tout compile (à faire avant chaque mise en ligne) |
| `npm run start` | lance la version compilée |
| `npm run lint` | vérifie la qualité du code |
| `npm test` | lance les tests automatiques (calcul des prix, filtres, factures) |

## 7. Organisation du code

```
src/
├─ app/(boutique)/   pages publiques (accueil, compte cliente, connexion, pages d'info…)
├─ app/admin/        espace créatrice (réservé aux comptes admin)
├─ app/auth/         retour après un clic dans un email (confirmation, lien magique)
├─ components/       éléments d'interface (header, footer, boutons…)
├─ config/site.ts    réglages de la marque
├─ content/          textes des pages en Markdown
├─ lib/              outils (Supabase, validation des formulaires, prix, cookies…)
└─ proxy.ts          maintient la session ouverte et protège /compte et /admin
supabase/migrations/ scripts de création de la base de données
```

## 8. Avancement

- [x] Phase 1 — Design system, header/footer, menu mobile, bandeau cookies, pages d'info et légales, pages 404/500
- [x] Phase 2 — Base de données Supabase, comptes clientes, menu du compte, adresses, RGPD, formulaire de contact
- [x] Phase 3 — Catalogue (filtres, tri, recherche), fiches produits, favoris, panier, 12 produits de démo
- [x] Phase 4 — Tunnel de commande, paiement Stripe, réservation du stock, factures PDF numérotées
- [x] Phase 5 — Espace créatrice : tableau de bord, commandes (statuts, remboursements, bons de préparation), clientes (export CSV), produits & photos, catégories, messages, paramètres
- [x] Phase 6 — Expédition Sendcloud : points relais Mondial Relay sur carte, étiquettes à l'unité et en lot (A4 / 10×15), suivi automatique
- [ ] Phase 7 — Emails, codes promo, avis, newsletter
- [ ] Phase 8 — SEO, tests, mise en ligne sur Vercel

Les sections « Configurer les clés » et « Déployer sur Vercel » seront ajoutées avec les
phases concernées.
