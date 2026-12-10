# Boutique de voiles — site e-commerce

Site de vente en ligne de voiles (hijabs) : Next.js 16, TypeScript, Tailwind CSS 4.
Supabase, Stripe, Sendcloud et Resend seront branchés au fil des phases.

> Le nom de la marque est **provisoire** (« Atelier Voile »). Pour le changer, modifiez
> uniquement `name` dans `src/config/site.ts`.

## 1. Installer le projet sur votre ordinateur

Prérequis : [Node.js](https://nodejs.org) version 20 ou plus récente.

```bash
npm install                 # installe les dépendances (une seule fois)
cp .env.example .env.local  # crée votre fichier de configuration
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

## 3. Commandes utiles

| Commande | Rôle |
| --- | --- |
| `npm run dev` | lance le site en développement |
| `npm run build` | vérifie que tout compile (à faire avant chaque mise en ligne) |
| `npm run start` | lance la version compilée |
| `npm run lint` | vérifie la qualité du code |

## 4. Organisation du code

```
src/
├─ app/(boutique)/   pages publiques (accueil, pages d'info, pages légales…)
├─ components/       éléments d'interface (header, footer, boutons…)
├─ config/site.ts    réglages de la marque
├─ content/          textes des pages en Markdown
└─ lib/              outils (formatage des prix, cookies, lecture des textes…)
```

## 5. Avancement

- [x] Phase 1 — Design system, header/footer, menu mobile, bandeau cookies, pages d'info et légales, pages 404/500
- [ ] Phase 2 — Base de données Supabase, comptes clientes, menu du compte
- [ ] Phase 3 — Catalogue, fiches produits, panier
- [ ] Phase 4 — Paiement Stripe et commandes
- [ ] Phase 5 — Espace créatrice (admin)
- [ ] Phase 6 — Expédition Sendcloud
- [ ] Phase 7 — Emails, codes promo, avis, newsletter
- [ ] Phase 8 — SEO, tests, mise en ligne sur Vercel

Les sections « Configurer les clés » et « Déployer sur Vercel » seront ajoutées avec les
phases concernées.
