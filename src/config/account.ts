/** Rubriques de l'espace client (menu déroulant du header + menu de la page compte). */
export const accountNav = [
  { label: "Mon profil", href: "/compte/profil" },
  { label: "Mes commandes", href: "/compte/commandes" },
  { label: "Mes adresses", href: "/compte/adresses" },
  { label: "Mes favoris", href: "/compte/favoris" },
  { label: "Paramètres du compte", href: "/compte/parametres" },
] as const;
