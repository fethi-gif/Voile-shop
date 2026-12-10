import type { ReactNode } from "react";

/** Titre d'une rubrique du compte. */
export function AccountHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      {description && <p className="mt-2 text-sm text-taupe">{description}</p>}
    </div>
  );
}

/** Bloc encadré d'une rubrique. */
export function AccountCard({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-sable p-5 sm:p-7">
      {title && <h2 className="mb-5 text-2xl">{title}</h2>}
      {children}
    </section>
  );
}

/** Squelette affiché pendant le chargement. */
export function AccountSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-label="Chargement…">
      <div className="h-9 w-48 rounded-lg bg-creme" />
      <div className="h-40 rounded-2xl bg-creme" />
      <div className="h-40 rounded-2xl bg-creme" />
    </div>
  );
}
