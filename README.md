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

## 4. Commandes utiles

| Commande | Rôle |
| --- | --- |
| `npm run dev` | lance le site en développement |
| `npm run build` | vérifie que tout compile (à faire avant chaque mise en ligne) |
| `npm run start` | lance la version compilée |
| `npm run lint` | vérifie la qualité du code |

## 5. Organisation du code

```
src/
├─ app/(boutique)/   pages publiques (accueil, compte cliente, connexion, pages d'info…)
├─ app/auth/         retour après un clic dans un email (confirmation, lien magique)
├─ components/       éléments d'interface (header, footer, boutons…)
├─ config/site.ts    réglages de la marque
├─ content/          textes des pages en Markdown
├─ lib/              outils (Supabase, validation des formulaires, prix, cookies…)
└─ proxy.ts          maintient la session ouverte et protège /compte et /admin
supabase/migrations/ scripts de création de la base de données
```

## 6. Avancement

- [x] Phase 1 — Design system, header/footer, menu mobile, bandeau cookies, pages d'info et légales, pages 404/500
- [x] Phase 2 — Base de données Supabase, comptes clientes, menu du compte, adresses, RGPD, formulaire de contact
- [x] Phase 3 — Catalogue (filtres, tri, recherche), fiches produits, favoris, panier, 12 produits de démo
- [ ] Phase 4 — Paiement Stripe et commandes
- [ ] Phase 5 — Espace créatrice (admin)
- [ ] Phase 6 — Expédition Sendcloud
- [ ] Phase 7 — Emails, codes promo, avis, newsletter
- [ ] Phase 8 — SEO, tests, mise en ligne sur Vercel

Les sections « Configurer les clés » et « Déployer sur Vercel » seront ajoutées avec les
phases concernées.
