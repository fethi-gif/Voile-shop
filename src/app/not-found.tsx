import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

export const metadata: Metadata = { title: "Page introuvable" };

/** Page 404 : affichée pour toute adresse qui n'existe pas. */
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-creme px-6 py-24 text-center">
      <Logo className="mb-12" />
      <p className="font-serif text-8xl text-rose">404</p>
      <h1 className="mt-4 text-3xl sm:text-4xl">Cette page s&apos;est envolée…</h1>
      <p className="mt-4 max-w-md text-[15px] leading-7 text-taupe">
        Comme un voile emporté par le vent, la page que vous cherchez n&apos;existe pas ou plus.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Retour à l&apos;accueil</ButtonLink>
        <ButtonLink href="/boutique" variant="secondary">
          Voir la boutique
        </ButtonLink>
      </div>
    </main>
  );
}
