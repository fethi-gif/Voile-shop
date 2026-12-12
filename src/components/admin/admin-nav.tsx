"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Mail, Package, Settings, ShoppingBag, Store, Tags, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export const adminNav = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/commandes", label: "Commandes", icon: ShoppingBag },
  { href: "/admin/clientes", label: "Clientes", icon: Users },
  { href: "/admin/produits", label: "Produits & stock", icon: Package },
  { href: "/admin/categories", label: "Catégories", icon: Tags },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings },
];

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

/** Menu de l'espace créatrice : colonne sur ordinateur, barre défilante sur téléphone. */
export function AdminNav({ pathname = "" }: { pathname?: string }) {
  return (
    <nav aria-label="Espace créatrice">
      <ul className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-col">
        {adminNav.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm whitespace-nowrap transition-colors",
                  active ? "bg-encre text-blanc" : "text-encre hover:bg-sable/60",
                )}
              >
                <Icon className="size-4" strokeWidth={1.5} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
        <li className="shrink-0 lg:mt-6 lg:border-t lg:border-sable lg:pt-4">
          <Link href="/" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm whitespace-nowrap text-taupe hover:text-encre">
            <Store className="size-4" strokeWidth={1.5} aria-hidden /> Voir la boutique
          </Link>
        </li>
      </ul>
    </nav>
  );
}

export function AdminNavActive() {
  return <AdminNav pathname={usePathname()} />;
}
