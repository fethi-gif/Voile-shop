/**
 * Configuration centrale de la marque.
 * 👉 Pour changer le nom de la marque, les réseaux sociaux ou le logo,
 *    c'est ICI (et uniquement ici) qu'il faut modifier.
 */
function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  const vercel =
    process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}

export const siteConfig = {
  /** Nom provisoire : à remplacer par le vrai nom de la marque. */
  name: "Atelier Voile",
  /** Phrase d'accroche courte (affichée dans les partages de lien). */
  tagline: "Voiles délicats, pensés pour toutes les femmes",
  description:
    "Hijabs et voiles en jersey, mousseline, soie de Médine et modal. Des matières douces et des couleurs choisies avec soin, expédiés depuis la France.",
  /**
   * URL publique du site : nom de domaine final s'il est défini, sinon l'adresse
   * Vercel (détectée automatiquement), sinon l'adresse locale.
   */
  url: siteUrl(),
  /**
   * Tant que la boutique n'est pas officiellement ouverte, on demande à Google
   * de ne pas référencer le site (pages légales encore à compléter, produits de démo).
   */
  indexable: process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true",
  /**
   * Logo : laisser `null` pour afficher le logo texte.
   * Pour utiliser une image, déposer le fichier dans /public (ex. /logo.svg)
   * et indiquer son chemin ici avec ses dimensions.
   */
  logo: null as null | { src: string; width: number; height: number },
  contactEmail: "contact@exemple.fr",
  social: {
    instagram: "https://www.instagram.com/",
    tiktok: "https://www.tiktok.com/",
  },
  /** Valeurs par défaut — elles deviendront modifiables depuis l'admin (phase 7). */
  shipping: {
    freeShippingThreshold: 49,
    colissimoPrice: 6.9,
    mondialRelayPrice: 4.5,
  },
} as const;

export type NavItem = { label: string; href: string };

/** Liens principaux du menu. */
export const mainNav: NavItem[] = [
  { label: "Nouveautés", href: "/boutique?tri=nouveautes" },
  { label: "Boutique", href: "/boutique" },
  { label: "Coffrets cadeaux", href: "/boutique/coffrets-cadeaux" },
  { label: "Comment porter son voile", href: "/guide-comment-porter-son-voile" },
  { label: "Notre histoire", href: "/notre-histoire" },
];

/** Catégories de départ (elles passeront en base de données en phase 2). */
export const defaultCategories = [
  { slug: "jersey", name: "Jersey", tone: "#d9c4b0" },
  { slug: "mousseline", name: "Mousseline", tone: "#e8d6cf" },
  { slug: "soie-de-medine", name: "Soie de Médine", tone: "#cbb7a6" },
  { slug: "modal", name: "Modal", tone: "#ddd0c2" },
  { slug: "sous-voiles-bonnets", name: "Sous-voiles & bonnets", tone: "#b8a596" },
  { slug: "accessoires", name: "Accessoires", tone: "#e4cfc4" },
  { slug: "coffrets-cadeaux", name: "Coffrets cadeaux", tone: "#d4b9ae" },
] as const;

export const footerNav: { title: string; links: NavItem[] }[] = [
  {
    title: "Boutique",
    links: [
      { label: "Tous les voiles", href: "/boutique" },
      { label: "Jersey", href: "/boutique/jersey" },
      { label: "Mousseline", href: "/boutique/mousseline" },
      { label: "Soie de Médine", href: "/boutique/soie-de-medine" },
      { label: "Accessoires", href: "/boutique/accessoires" },
    ],
  },
  {
    title: "Aide",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "Livraison & retours", href: "/livraison-et-retours" },
      { label: "Comment porter son voile", href: "/guide-comment-porter-son-voile" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Informations légales",
    links: [
      { label: "Mentions légales", href: "/legal/mentions-legales" },
      { label: "CGV", href: "/legal/cgv" },
      { label: "Droit de rétractation", href: "/legal/droit-de-retractation" },
      { label: "Confidentialité", href: "/legal/politique-de-confidentialite" },
      { label: "Cookies", href: "/legal/politique-cookies" },
    ],
  },
];
