"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { UserRound } from "lucide-react";

type MenuLink = { label: string; href: string };

/** Liens proposés quand la cliente n'est pas connectée. */
const guestLinks: MenuLink[] = [
  { label: "Se connecter", href: "/connexion" },
  { label: "Créer un compte", href: "/inscription" },
];

/**
 * Menu déroulant du compte (icône dans le header).
 * Accessible : ouverture au clic/clavier, fermeture par Échap, clic à l'extérieur
 * ou navigation. La version « connectée » est branchée en phase 2.
 */
export function AccountMenu() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Ferme le menu quand la page est masquée lors d'une navigation (Next.js Activity)
  useLayoutEffect(() => () => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    // Place le focus sur le premier lien pour la navigation au clavier
    rootRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Flèches haut/bas pour se déplacer dans le menu
  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [],
    );
    const i = items.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
    items[next]?.focus();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Mon compte"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className="grid size-10 place-items-center rounded-full transition-colors hover:bg-creme"
      >
        <UserRound className="size-5" strokeWidth={1.5} />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Mon compte"
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 z-50 mt-2 w-60 origin-top-right animate-fade-in rounded-2xl border border-sable bg-blanc p-2 shadow-lg shadow-encre/5"
        >
          <p className="px-3 pt-2 pb-3 text-xs text-taupe">
            Bienvenue ! Connectez-vous pour suivre vos commandes.
          </p>
          {guestLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm hover:bg-creme focus:bg-creme focus:outline-none"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
