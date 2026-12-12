/**
 * Périodes du tableau de bord (heure de Paris) et période précédente
 * de même durée, pour la comparaison.
 */
export const PERIODS = [
  { value: "jour", label: "Aujourd'hui" },
  { value: "semaine", label: "7 jours" },
  { value: "mois", label: "30 jours" },
  { value: "annee", label: "12 mois" },
  { value: "perso", label: "Personnalisée" },
] as const;

export type PeriodValue = (typeof PERIODS)[number]["value"];

const DAY = 24 * 3600 * 1000;

/** Minuit (heure de Paris) du jour donné, au format Date UTC. */
function parisMidnight(date: Date) {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(date); // AAAA-MM-JJ
  // Décalage Paris/UTC à cette date (gère l'heure d'été)
  const probe = new Date(`${ymd}T12:00:00Z`);
  const parisHour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hour: "2-digit", hourCycle: "h23" }).format(probe));
  const offsetHours = parisHour - 12;
  return new Date(Date.parse(`${ymd}T00:00:00Z`) - offsetHours * 3600 * 1000);
}

export function resolvePeriod(params: { periode?: string; du?: string; au?: string }, now = new Date()) {
  const period = (PERIODS.find((p) => p.value === params.periode)?.value ?? "mois") as PeriodValue;
  const tomorrow = new Date(parisMidnight(now).getTime() + DAY + 2 * 3600 * 1000);
  let to = parisMidnight(tomorrow); // fin = demain minuit (inclut aujourd'hui)
  let from: Date;

  switch (period) {
    case "jour":
      from = parisMidnight(now);
      break;
    case "semaine":
      from = new Date(to.getTime() - 7 * DAY);
      break;
    case "annee":
      from = new Date(to.getTime() - 365 * DAY);
      break;
    case "perso": {
      const du = /^\d{4}-\d{2}-\d{2}$/.test(params.du ?? "") ? new Date(`${params.du}T12:00:00Z`) : null;
      const au = /^\d{4}-\d{2}-\d{2}$/.test(params.au ?? "") ? new Date(`${params.au}T12:00:00Z`) : null;
      from = du ? parisMidnight(du) : new Date(to.getTime() - 30 * DAY);
      if (au) to = parisMidnight(new Date(au.getTime() + DAY));
      if (from >= to) from = new Date(to.getTime() - DAY);
      break;
    }
    default:
      from = new Date(to.getTime() - 30 * DAY);
  }
  const length = to.getTime() - from.getTime();
  return {
    period,
    from,
    to,
    previousFrom: new Date(from.getTime() - length),
    previousTo: from,
    days: Math.round(length / DAY),
  };
}

/** Évolution en % par rapport à la période précédente (null si pas de référence). */
export function delta(current: number, previous: number) {
  if (!previous) return current ? null : 0;
  return Math.round(((current - previous) / previous) * 100);
}
