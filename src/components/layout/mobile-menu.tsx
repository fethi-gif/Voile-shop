"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";
import { defaultCategories, mainNav, siteConfig } from "@/config/site";

/** Menu « hamburger » plein écran pour mobile. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => () => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    // Bloque le scroll de la page derrière le menu
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        aria-label="Ouvrir le menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="grid size-10 place-items-center rounded-full hover:bg-creme lg:hidden"
      >
        <Menu className="size-5" strokeWidth={1.5} />
      </button>

      {/* Rendu dans <body> : le flou du header empêcherait le menu de couvrir tout l'écran */}
      {open && createPortal(
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 animate-fade-in bg-encre/30" onClick={close} />
          <nav className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm animate-slide-in-left flex-col overflow-y-auto bg-blanc px-6 pt-5 pb-10">
            <div className="mb-8 flex items-center justify-between">
              <span className="font-serif text-xl tracking-[0.12em] uppercase">{siteConfig.name}</span>
              <button
                ref={closeRef}
                type="button"
                aria-label="Fermer le menu"
                onClick={close}
                className="grid size-10 place-items-center rounded-full hover:bg-creme"
              >
                <X className="size-5" strokeWidth={1.5} />
              </button>
            </div>

            <ul className="space-y-1">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={close} className="block py-2.5 font-serif text-2xl">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <p className="mt-8 mb-3 text-xs uppercase tracking-[0.25em] text-or">Matières</p>
            <ul className="grid grid-cols-2 gap-2">
              {defaultCategories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/boutique/${c.slug}`}
                    onClick={close}
                    className="block rounded-xl bg-creme px-3 py-3 text-sm"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-auto space-y-2 pt-10 text-sm text-taupe">
              <Link href="/faq" onClick={close} className="block">FAQ</Link>
              <Link href="/contact" onClick={close} className="block">Contact</Link>
            </div>
          </nav>
        </div>,
        document.body,
      )}
    </>
  );
}
