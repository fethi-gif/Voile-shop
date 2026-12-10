import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * Logo de la marque. Texte provisoire tant que `siteConfig.logo` est vide ;
 * il suffit d'y renseigner une image pour la remplacer partout.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center", className)}
      aria-label={`${siteConfig.name} — accueil`}
    >
      {siteConfig.logo ? (
        <Image
          src={siteConfig.logo.src}
          width={siteConfig.logo.width}
          height={siteConfig.logo.height}
          alt={siteConfig.name}
          priority
        />
      ) : (
        <span className="font-serif text-xl font-medium tracking-[0.12em] uppercase sm:text-[28px]">
          {siteConfig.name}
        </span>
      )}
    </Link>
  );
}
