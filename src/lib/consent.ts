/**
 * Gestion du consentement cookies (RGPD / recommandations CNIL).
 * Le choix est conservé 6 mois dans un cookie, puis redemandé.
 */
export const CONSENT_COOKIE = "consentement_cookies";
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 182; // ≈ 6 mois (la CNIL recommande 13 mois max)
export const OPEN_CONSENT_EVENT = "ouvrir-preferences-cookies";
export const CONSENT_UPDATED_EVENT = "consentement-mis-a-jour";

export type Consent = {
  /** Mesure d'audience (statistiques de visite). */
  audience: boolean;
  /** Publicité / réseaux sociaux (pixels Meta, TikTok…). */
  marketing: boolean;
  /** Date du choix, au format ISO. */
  date: string;
};

export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${CONSENT_COOKIE}=`))
    ?.split("=")[1];
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw)) as Consent;
  } catch {
    return null;
  }
}

export function saveConsent(choice: Omit<Consent, "date">) {
  const value: Consent = { ...choice, date: new Date().toISOString() };
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(value))}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax`;
  window.dispatchEvent(new CustomEvent(CONSENT_UPDATED_EVENT, { detail: value }));
}
