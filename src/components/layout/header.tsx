import Link from "next/link";
import { Suspense } from "react";
import { Heart, Search } from "lucide-react";
import { CartButton } from "@/components/cart/cart-button";
import { mainNav } from "@/config/site";
import { Container } from "@/components/ui/container";
import { AnnouncementBar } from "./announcement-bar";
import { AccountMenu } from "./account-menu";
import { AccountMenuServer } from "./account-menu-server";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

const iconClass =
  "grid size-10 place-items-center rounded-full transition-colors hover:bg-creme";

export function Header({ freeShippingThresholdCents }: { freeShippingThresholdCents: number }) {
  return (
    <header className="sticky top-0 z-40">
      <AnnouncementBar freeShippingThresholdCents={freeShippingThresholdCents} />
      <div className="border-b border-sable/70 bg-blanc/90 backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-2 sm:h-20">
          {/* Gauche : menu mobile */}
          <div className="flex flex-1 items-center lg:hidden">
            <MobileMenu />
            <Link href="/boutique?recherche=1" aria-label="Rechercher" className={iconClass}>
              <Search className="size-5" strokeWidth={1.5} />
            </Link>
          </div>

          <Logo className="shrink-0" />

          {/* Centre : navigation desktop */}
          <nav aria-label="Navigation principale" className="hidden flex-1 justify-center lg:flex">
            <ul className="flex gap-7 text-sm">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="relative py-2 text-encre/90 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-or after:transition-transform hover:text-encre hover:after:scale-x-100"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Droite : icônes */}
          <div className="flex flex-1 items-center justify-end gap-0.5 lg:flex-none">
            <Link href="/boutique?recherche=1" aria-label="Rechercher" className={`${iconClass} hidden lg:grid`}>
              <Search className="size-5" strokeWidth={1.5} />
            </Link>
            <Link href="/compte/favoris" aria-label="Mes favoris" className={`${iconClass} hidden sm:grid`}>
              <Heart className="size-5" strokeWidth={1.5} />
            </Link>
            {/* La session est lue à chaque visite ; en attendant, menu « invitée » */}
            <Suspense fallback={<AccountMenu user={null} />}>
              <AccountMenuServer />
            </Suspense>
            <CartButton />
          </div>
        </Container>
      </div>
    </header>
  );
}
