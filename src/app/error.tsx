"use client";

import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

/** Page d'erreur (500) : affichée si une page plante de façon inattendue. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-creme px-6 py-24 text-center">
      <p className="font-serif text-7xl text-rose">Oups</p>
      <h1 className="mt-4 text-3xl sm:text-4xl">Un petit accroc dans le tissu</h1>
      <p className="mt-4 max-w-md text-[15px] leading-7 text-taupe">
        Une erreur inattendue s&apos;est produite. Réessayez dans un instant ; si le problème
        persiste, contactez-nous.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => retry()} className={buttonClasses()}>
          Réessayer
        </button>
        <Link href="/" className={buttonClasses({ variant: "secondary" })}>
          Retour à l&apos;accueil
        </Link>
      </div>
    </main>
  );
}
