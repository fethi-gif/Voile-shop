import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNav, AdminNavActive } from "@/components/admin/admin-nav";
import { Skeleton } from "@/components/admin/ui";
import { siteConfig } from "@/config/site";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Espace créatrice", template: `%s · Espace créatrice` },
  robots: { index: false, follow: false },
};

/** Vérifie le rôle admin avant d'afficher quoi que ce soit (en plus du RLS en base). */
async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-creme/60">
      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-4 lg:grid-cols-[230px_1fr] lg:gap-10 lg:px-8 lg:py-8">
        <aside className="no-print lg:sticky lg:top-8 lg:h-fit">
          <Link href="/admin" className="mb-4 block px-3 lg:mb-8">
            <span className="block font-serif text-xl tracking-[0.12em] uppercase">{siteConfig.name}</span>
            <span className="text-xs tracking-[0.2em] text-or uppercase">Espace créatrice</span>
          </Link>
          <Suspense fallback={<AdminNav />}>
            <AdminNavActive />
          </Suspense>
        </aside>
        <main className="min-w-0">
          <Suspense fallback={<Skeleton />}>
            <AdminGate>{children}</AdminGate>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
