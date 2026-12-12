import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { AccountNav, AccountNavActive } from "./account-nav";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <Container className="py-10 sm:py-14">
      <p className="mb-6 text-xs font-medium uppercase tracking-[0.25em] text-or">Mon compte</p>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr] lg:gap-14">
        <aside>
          {/* L'onglet actif dépend de l'adresse : lu au moment de la visite */}
          <Suspense fallback={<AccountNav />}>
            <AccountNavActive />
          </Suspense>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </Container>
  );
}
