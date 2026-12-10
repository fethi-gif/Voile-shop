import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Combine des classes Tailwind en évitant les doublons/conflits. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const euroFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

const euroRoundFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

/** Formate un montant en euros : 12.5 → « 12,50 € », 49 → « 49 € ». */
export function formatPrice(amount: number) {
  return Number.isInteger(amount) ? euroRoundFormatter.format(amount) : euroFormatter.format(amount);
}
