"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CONSENT_UPDATED_EVENT, OPEN_CONSENT_EVENT, readConsent, saveConsent } from "@/lib/consent";
import { cn } from "@/lib/utils";

const btn =
  "h-11 flex-1 rounded-full border border-encre px-5 text-sm font-medium transition-colors hover:bg-encre hover:text-blanc";

/**
 * Bandeau cookies conforme CNIL : « Tout refuser » est aussi visible et
 * accessible que « Tout accepter », et le choix est modifiable à tout moment
 * (lien « Gérer les cookies » dans le pied de page).
 */
export function CookieBanner() {
  // Un choix a-t-il déjà été enregistré ? (lu dans le cookie, côté navigateur uniquement)
  const hasChoice = useSyncExternalStore(
    subscribeToConsent,
    () => readConsent() !== null,
    () => true, // côté serveur : on n'affiche rien
  );
  const [reopened, setReopened] = useState(false);
  const [details, setDetails] = useState(false);
  const [audience, setAudience] = useState(false);
  const [marketing, setMarketing] = useState(false);

  // Réouverture via le lien « Gérer les cookies »
  useEffect(() => {
    const reopen = () => {
      const current = readConsent();
      setAudience(current?.audience ?? false);
      setMarketing(current?.marketing ?? false);
      setDetails(true);
      setReopened(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  const visible = reopened || !hasChoice;
  if (!visible) return null;

  const decide = (choice: { audience: boolean; marketing: boolean }) => {
    saveConsent(choice);
    setReopened(false);
    setDetails(false);
  };

  return (
    <div
      role="region"
      aria-label="Gestion des cookies"
      className="fixed inset-x-3 bottom-3 z-[60] animate-fade-up rounded-2xl border border-sable bg-blanc p-5 shadow-xl shadow-encre/10 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:max-w-md"
    >
      <p className="font-serif text-xl">Un petit mot sur les cookies</p>
      <p className="mt-2 text-sm leading-6 text-taupe">
        Nous utilisons des cookies indispensables au fonctionnement du site (panier, connexion).
        Avec votre accord, nous aimerions aussi mesurer l&apos;audience et mieux faire connaître
        nos voiles sur les réseaux sociaux.{" "}
        <Link href="/legal/politique-cookies" className="text-rose-fonce underline underline-offset-4">
          En savoir plus
        </Link>
      </p>

      {details && (
        <fieldset className="mt-4 space-y-3 rounded-xl bg-creme p-4 text-sm">
          <legend className="sr-only">Choisir les cookies</legend>
          <label className="flex items-start gap-3 opacity-70">
            <input type="checkbox" checked disabled className="mt-1 accent-rose-fonce" />
            <span><strong className="font-medium">Indispensables</strong> — toujours actifs</span>
          </label>
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={audience}
              onChange={(e) => setAudience(e.target.checked)}
              className="mt-1 accent-rose-fonce"
            />
            <span><strong className="font-medium">Mesure d&apos;audience</strong> — statistiques de visite anonymes</span>
          </label>
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)}
              className="mt-1 accent-rose-fonce"
            />
            <span><strong className="font-medium">Réseaux sociaux & publicité</strong> — Instagram, TikTok</span>
          </label>
        </fieldset>
      )}

      {/* Les deux choix principaux ont exactement le même style */}
      <div className="mt-4 flex gap-2">
        <button type="button" className={btn} onClick={() => decide({ audience: false, marketing: false })}>
          Tout refuser
        </button>
        <button type="button" className={btn} onClick={() => decide({ audience: true, marketing: true })}>
          Tout accepter
        </button>
      </div>
      <button
        type="button"
        onClick={() => (details ? decide({ audience, marketing }) : setDetails(true))}
        className="mt-3 w-full text-center text-sm text-taupe underline underline-offset-4 hover:text-encre"
      >
        {details ? "Enregistrer mes choix" : "Personnaliser"}
      </button>
    </div>
  );
}

function subscribeToConsent(onChange: () => void) {
  window.addEventListener(CONSENT_UPDATED_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_UPDATED_EVENT, onChange);
}

/** Lien « Gérer les cookies » (pied de page) qui rouvre le bandeau. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={cn("text-left", className)}
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
    >
      Gérer les cookies
    </button>
  );
}
