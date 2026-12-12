/**
 * Génère les DONNÉES DE DÉMONSTRATION :
 *  - les photos provisoires (public/demo/*.webp), dessinées par le code ;
 *  - le script SQL d'insertion des produits (supabase/seed/demo_products.sql).
 *
 * Lancer : node scripts/generate-demo.mjs
 * Pour tout supprimer avant l'ouverture : voir supabase/purge-demo.sql
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const IMG_DIR = path.join(ROOT, "public", "demo");
const SQL_FILE = path.join(ROOT, "supabase", "seed", "demo_products.sql");

/* ─── Catalogue de démonstration (12 produits, prix entre 12 et 35 €) ─── */
const care = {
  jersey: "Lavage en machine à 30 °C, en filet. Pas de sèche-linge. Repassage doux si besoin.",
  mousseline: "Lavage à la main à l'eau froide. Séchage à plat. Repassage à basse température, côté envers.",
  soie: "Lavage à la main ou en machine à 30 °C, programme délicat. Se froisse très peu.",
  modal: "Lavage en machine à 30 °C, en filet. Séchage à l'air libre.",
  bonnet: "Lavage en machine à 30 °C. Ne pas repasser.",
  accessoire: "Conserver au sec, dans sa boîte.",
};

const products = [
  {
    slug: "jersey-premium", category: "jersey", name: "Jersey premium",
    material: "Jersey de coton et élasthanne", dimensions: "180 × 70 cm", care: care.jersey,
    price: 1490, popularity: 98, featured: true, daysAgo: 40,
    description: "Notre indispensable du quotidien : un jersey dense et opaque, légèrement extensible, qui se met en quelques secondes sans épingle et ne glisse pas.",
    variants: [
      ["Sable", "#d8c3a5", "beige", 24], ["Rose poudré", "#e3bcb5", "rose", 18],
      ["Noir", "#2b2624", "noir", 30], ["Taupe", "#8b7b70", "marron", 3], ["Blanc cassé", "#f1ebe1", "blanc", 0],
    ],
  },
  {
    slug: "jersey-cotele", category: "jersey", name: "Jersey côtelé",
    material: "Jersey côtelé de viscose", dimensions: "175 × 70 cm", care: care.jersey,
    price: 1690, popularity: 61, featured: false, daysAgo: 6,
    description: "Une maille côtelée au relief délicat, douce et légère, qui apporte du caractère à une tenue simple.",
    variants: [["Moka", "#7a5c4d", "marron", 12], ["Vert sauge", "#a3b09a", "vert", 9], ["Gris perle", "#c9c6c1", "gris", 2]],
  },
  {
    slug: "mousseline-de-soie", category: "mousseline", name: "Mousseline de soie",
    material: "Mousseline de polyester effet soie", dimensions: "180 × 75 cm", care: care.mousseline,
    price: 1590, popularity: 84, featured: true, daysAgo: 30,
    description: "Légère et aérienne, cette mousseline tombe avec grâce. Parfaite pour les grandes occasions comme pour sublimer le quotidien.",
    variants: [["Nude", "#e6cdb8", "beige", 15], ["Lilas", "#c8b6d1", "violet", 7], ["Bleu ciel", "#b9cfe0", "bleu", 11], ["Noir", "#2b2624", "noir", 20]],
  },
  {
    slug: "mousseline-crepe", category: "mousseline", name: "Mousseline crêpe",
    material: "Mousseline crêpe", dimensions: "180 × 75 cm", care: care.mousseline,
    price: 1790, compare: 2290, popularity: 52, featured: false, daysAgo: 4,
    description: "Une mousseline au grain crêpe, plus opaque et qui accroche légèrement : elle reste en place sans effort.",
    variants: [["Champagne", "#e8d6b5", "beige", 8], ["Vieux rose", "#c9a19a", "rose", 14], ["Kaki", "#8a8466", "vert", 1]],
  },
  {
    slug: "soie-de-medine-classique", category: "soie-de-medine", name: "Soie de Médine classique",
    material: "Soie de Médine (polyester crêpe)", dimensions: "185 × 70 cm", care: care.soie,
    price: 1990, popularity: 90, featured: true, daysAgo: 25,
    description: "Fluide, opaque et facile à draper, la soie de Médine est la matière préférée de nos clientes. Elle ne se froisse presque pas.",
    variants: [["Beige", "#d9c4a8", "beige", 22], ["Bordeaux", "#6e2a33", "bordeaux", 10], ["Marine", "#28344d", "bleu", 6], ["Noir", "#2b2624", "noir", 25]],
  },
  {
    slug: "soie-de-medine-xl", category: "soie-de-medine", name: "Soie de Médine XL",
    material: "Soie de Médine (polyester crêpe)", dimensions: "200 × 90 cm", care: care.soie,
    price: 2490, popularity: 47, featured: false, daysAgo: 2,
    description: "Notre soie de Médine en grand format, pour des drapés amples et couvrants.",
    variants: [["Taupe", "#8b7b70", "marron", 9], ["Terracotta", "#b56a4f", "orange", 4], ["Ivoire", "#f3ecdd", "blanc", 13]],
  },
  {
    slug: "modal-doux", category: "modal", name: "Modal doux",
    material: "Modal et coton", dimensions: "180 × 70 cm", care: care.modal,
    price: 1890, popularity: 73, featured: true, daysAgo: 15,
    description: "D'une douceur incomparable, le modal est respirant et agréable même en été. Un voile qu'on ne sent pas.",
    variants: [["Lin", "#d6c9b3", "beige", 16], ["Rose thé", "#d9a9a1", "rose", 11], ["Anthracite", "#45403d", "gris", 19]],
  },
  {
    slug: "modal-borde-dentelle", category: "modal", name: "Modal bordé dentelle",
    material: "Modal, finitions dentelle", dimensions: "180 × 70 cm", care: care.modal,
    price: 2290, popularity: 39, featured: false, daysAgo: 1,
    description: "Notre modal tout doux, bordé d'une fine dentelle ton sur ton pour une touche féminine et délicate.",
    variants: [["Écru", "#efe6d6", "blanc", 6], ["Poudre", "#e8c9c0", "rose", 5]],
  },
  {
    slug: "bonnet-tube", category: "sous-voiles-bonnets", name: "Bonnet tube",
    material: "Jersey de coton", dimensions: "Taille unique, extensible", care: care.bonnet,
    price: 1200, popularity: 80, featured: false, daysAgo: 35,
    description: "Le sous-voile simple et confortable qui maintient les cheveux et empêche le voile de glisser.",
    variants: [["Noir", "#2b2624", "noir", 40], ["Beige", "#d9c4a8", "beige", 28], ["Blanc", "#f5f2ec", "blanc", 17]],
  },
  {
    slug: "sous-voile-croise", category: "sous-voiles-bonnets", name: "Sous-voile croisé",
    material: "Jersey de viscose", dimensions: "Taille unique, extensible", care: care.bonnet,
    price: 1290, popularity: 44, featured: false, daysAgo: 20,
    description: "Un sous-voile avec croisé sur le front, élégant même s'il dépasse légèrement du voile.",
    variants: [["Noir", "#2b2624", "noir", 15], ["Taupe", "#8b7b70", "marron", 0], ["Rose poudré", "#e3bcb5", "rose", 8]],
  },
  {
    slug: "coffret-aimants-epingles", category: "accessoires", name: "Coffret aimants & épingles",
    material: "Aimants laqués, épingles en acier inoxydable", dimensions: "6 aimants + 12 épingles", care: care.accessoire,
    price: 1250, popularity: 66, featured: false, daysAgo: 28,
    description: "Des aimants qui remplacent les épingles sans abîmer les tissus délicats, et des épingles perlées, dans une jolie boîte.",
    variants: [["Doré", "#c9a660", "dore", 21], ["Argenté", "#c3c3c3", "gris", 12]],
  },
  {
    slug: "coffret-douceur", category: "coffrets-cadeaux", name: "Coffret Douceur",
    material: "Voile modal + bonnet tube + 2 aimants", dimensions: "Coffret cadeau", care: care.modal,
    price: 3490, compare: 3990, popularity: 58, featured: true, daysAgo: 10,
    description: "Le cadeau idéal : un voile en modal, son bonnet assorti et deux aimants, présentés dans un coffret avec un mot personnalisé.",
    variants: [["Rose thé", "#d9a9a1", "rose", 5], ["Lin", "#d6c9b3", "beige", 7]],
  },
];

/* ─── Photos provisoires : un « tissu drapé » dans la couleur de chaque variante ─── */
function lighten(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.round(c + (255 - c) * amount);
  const r = mix(n >> 16), g = mix((n >> 8) & 255), b = mix(n & 255);
  return `rgb(${r},${g},${b})`;
}

function drapeSvg(hex, variant) {
  const dark = "rgba(40,30,25,0.10)";
  const light = "rgba(255,255,255,0.28)";
  const folds =
    variant === 1
      ? [70, 160, 250, 330, 410]
      : [40, 120, 210, 300, 380, 450];
  const curve = (x, k) => `M${x} -20 C ${x + 60 * k} 220, ${x - 50 * k} 560, ${x + 30 * k} 1020`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 500 1000" preserveAspectRatio="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${lighten(hex, 0.18)}"/>
      <stop offset="0.55" stop-color="${hex}"/>
      <stop offset="1" stop-color="${lighten(hex, 0.05)}"/>
    </linearGradient>
    <radialGradient id="glow" cx="${variant === 1 ? 0.3 : 0.7}" cy="0.25" r="0.8">
      <stop offset="0" stop-color="rgba(255,255,255,0.35)"/>
      <stop offset="1" stop-color="rgba(255,255,255,0)"/>
    </radialGradient>
  </defs>
  <rect width="500" height="1000" fill="url(#bg)"/>
  ${folds.map((x, i) => `<path d="${curve(x, i % 2 ? 1 : -1)}" stroke="${dark}" stroke-width="${18 + (i % 3) * 8}" fill="none"/>`).join("")}
  ${folds.map((x, i) => `<path d="${curve(x + 22, i % 2 ? 1 : -1)}" stroke="${light}" stroke-width="3" fill="none"/>`).join("")}
  <rect width="500" height="1000" fill="url(#glow)"/>
</svg>`;
}

fs.mkdirSync(IMG_DIR, { recursive: true });
fs.mkdirSync(path.dirname(SQL_FILE), { recursive: true });

const slugify = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

for (const p of products) {
  for (const [color, hex] of p.variants) {
    for (const v of [1, 2]) {
      const file = path.join(IMG_DIR, `${p.slug}-${slugify(color)}-${v}.webp`);
      await sharp(Buffer.from(drapeSvg(hex, v))).webp({ quality: 72 }).toFile(file);
    }
  }
}

/* ─── Script SQL (compact : les données sont passées en JSON) ─── */
const data = products.map((p) => ({
  slug: p.slug, name: p.name, description: p.description, category: p.category,
  material: p.material, dimensions: p.dimensions, care: p.care, price: p.price,
  compare: p.compare ?? null, featured: p.featured, popularity: p.popularity, days_ago: p.daysAgo,
  variants: p.variants.map(([color, hex, family, stock], i) => ({
    color, hex, family, stock, position: i, color_slug: slugify(color),
    sku: `DEMO-${p.slug}-${slugify(color)}`.toUpperCase(),
  })),
}));

const sql = `-- ════════════════════════════════════════════════════════════════════
--  DONNÉES DE DÉMONSTRATION — 12 produits (généré par scripts/generate-demo.mjs)
--  Toutes ces lignes ont is_demo = true : supabase/purge-demo.sql les supprime.
-- ════════════════════════════════════════════════════════════════════
with data as (
  select x as p from jsonb_array_elements($json$${JSON.stringify(data)}$json$::jsonb) as x
), prods as (
  insert into public.products (slug, name, description, category_id, material, dimensions, care,
    price_cents, compare_at_price_cents, is_featured, popularity, is_demo, created_at)
  select p->>'slug', p->>'name', p->>'description', c.id, p->>'material', p->>'dimensions', p->>'care',
    (p->>'price')::int, (p->>'compare')::int, (p->>'featured')::boolean, (p->>'popularity')::int, true,
    now() - make_interval(days => (p->>'days_ago')::int)
  from data join public.categories c on c.slug = p->>'category'
  returning id, slug
), vars as (
  insert into public.product_variants (product_id, color_name, color_hex, color_family, sku, stock, position)
  select prods.id, v->>'color', v->>'hex', v->>'family', v->>'sku', (v->>'stock')::int, (v->>'position')::int
  from prods join data on data.p->>'slug' = prods.slug, jsonb_array_elements(data.p->'variants') as v
  returning id, product_id, sku, position
)
insert into public.product_images (product_id, variant_id, storage_path, alt, position)
select vars.product_id, vars.id,
  '/demo/' || (data.p->>'slug') || '-' || (v->>'color_slug') || '-' || n || '.webp',
  (data.p->>'name') || ' coloris ' || (v->>'color') || ' (photo provisoire)',
  vars.position * 2 + n - 1
from vars
join prods on prods.id = vars.product_id
join data on data.p->>'slug' = prods.slug
cross join lateral jsonb_array_elements(data.p->'variants') as v
cross join generate_series(1, 2) as n
where v->>'sku' = vars.sku;
`;
fs.writeFileSync(SQL_FILE, sql);
console.log(`✓ ${fs.readdirSync(IMG_DIR).length} photos dans public/demo, SQL dans ${path.relative(ROOT, SQL_FILE)}`);
