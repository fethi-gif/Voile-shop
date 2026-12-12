"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { accountNav } from "@/config/account";
import { cn } from "@/lib/utils";
import { signOutAction } from "../(auth)/actions";

/** Version qui surligne la rubrique en cours (lit l'adresse de la page). */
export function AccountNavActive() {
  return <AccountNav pathname={usePathname()} />;
}

/** Menu de l'espace client : onglets défilants sur mobile, colonne sur ordinateur. */
export function AccountNav({ pathname = "" }: { pathname?: string }) {
  return (
    <nav aria-label="Mon compte" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:px-0">
      <ul className="flex gap-2 lg:flex-col lg:gap-1">
        {accountNav.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block rounded-full px-4 py-2.5 text-sm whitespace-nowrap transition-colors lg:rounded-xl",
                  active ? "bg-encre text-blanc" : "bg-creme hover:bg-sable lg:bg-transparent lg:hover:bg-creme",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
        <li className="shrink-0 lg:mt-4 lg:border-t lg:border-sable lg:pt-4">
          <form action={signOutAction}>
            <button type="submit" className="rounded-full px-4 py-2.5 text-sm whitespace-nowrap text-taupe hover:text-encre">
              Déconnexion
            </button>
          </form>
        </li>
      </ul>
    </nav>
  );
}
