import Link from "next/link";
import { footerNav, siteConfig } from "@/config/site";
import { Container } from "@/components/ui/container";
import { CookieSettingsButton } from "./cookie-banner";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6Z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 bg-creme text-sm">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="font-serif text-2xl tracking-[0.12em] uppercase">{siteConfig.name}</p>
          <p className="mt-3 max-w-xs leading-6 text-taupe">{siteConfig.tagline}.</p>
          <div className="mt-5 flex gap-2">
            <a
              href={siteConfig.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="grid size-10 place-items-center rounded-full border border-sable-fonce hover:bg-blanc"
            >
              <InstagramIcon />
            </a>
            <a
              href={siteConfig.social.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="grid size-10 place-items-center rounded-full border border-sable-fonce hover:bg-blanc"
            >
              <TikTokIcon />
            </a>
          </div>
        </div>

        {footerNav.map((section) => (
          <nav key={section.title} aria-label={section.title}>
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-encre">{section.title}</p>
            <ul className="space-y-2.5 text-taupe">
              {section.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-encre">
                    {link.label}
                  </Link>
                </li>
              ))}
              {section.title === "Informations légales" && (
                <li>
                  <CookieSettingsButton className="hover:text-encre" />
                </li>
              )}
            </ul>
          </nav>
        ))}
      </Container>
      <div className="border-t border-sable">
        <Container className="flex flex-col gap-2 py-5 text-xs text-taupe sm:flex-row sm:justify-between">
          <p>© {siteConfig.name}. Tous droits réservés.</p>
          <p>Paiement sécurisé · Carte bancaire, Apple Pay, Google Pay</p>
        </Container>
      </div>
    </footer>
  );
}
