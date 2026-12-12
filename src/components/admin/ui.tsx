import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { OrderStatus } from "@/lib/types";
import { orderStatusLabels } from "@/lib/orders";
import { cn } from "@/lib/utils";

/** Titre de page de l'admin, avec actions éventuelles à droite. */
export function AdminHeader({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-taupe">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Card({ title, action, className, children }: { title?: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={cn("rounded-2xl border border-sable bg-blanc p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-serif text-xl">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const statusStyles: Record<OrderStatus, string> = {
  en_attente_paiement: "bg-sable/60 text-taupe",
  payee: "bg-or/15 text-[#7a5d2a]",
  en_preparation: "bg-[#e7ecf3] text-[#3d5574]",
  expediee: "bg-[#e9efe6] text-succes",
  livree: "bg-succes text-blanc",
  annulee: "bg-sable text-taupe",
  remboursee: "bg-erreur/10 text-erreur",
  partiellement_remboursee: "bg-erreur/10 text-erreur",
};

/** Pastille de statut (libellé texte + couleur : jamais la couleur seule). */
export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap", statusStyles[status])}>
      {orderStatusLabels[status]}
    </span>
  );
}

export function SmallButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-encre px-4 text-sm font-medium transition-colors hover:bg-encre hover:text-blanc disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function SmallLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-encre px-4 text-sm font-medium transition-colors hover:bg-encre hover:text-blanc",
        className,
      )}
      {...props}
    />
  );
}

export function PrimaryLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-encre px-4 text-sm font-medium text-blanc transition-colors hover:bg-rose-fonce",
        className,
      )}
      {...props}
    />
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl bg-creme px-6 py-12 text-center text-sm text-taupe">{children}</p>;
}

export function Skeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-label="Chargement…">
      <div className="h-9 w-56 rounded-lg bg-sable/60" />
      <div className="grid gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-28 rounded-2xl bg-sable/60" />)}
      </div>
      <div className="h-72 rounded-2xl bg-sable/60" />
    </div>
  );
}

const dateFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Paris" });
const dateTimeFmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });
export const formatDate = (iso: string | null) => (iso ? dateFmt.format(new Date(iso)) : "—");
export const formatDateTime = (iso: string | null) => (iso ? dateTimeFmt.format(new Date(iso)) : "—");
