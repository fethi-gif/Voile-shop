import Link from "next/link";
import { ProductGrid } from "@/components/shop/product-grid";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionTitle } from "@/components/ui/section-title";
import { getAllProducts, isAvailable, type Product } from "@/lib/catalog";

type Kind = "nouveautes" | "best-sellers";

const config: Record<Kind, { eyebrow: string; title: string; href: string; pick: (all: Product[]) => Product[] }> = {
  nouveautes: {
    eyebrow: "Tout juste arrivés",
    title: "Nouveautés",
    href: "/boutique",
    pick: (all) => all.filter(isAvailable).slice(0, 4),
  },
  "best-sellers": {
    eyebrow: "Vos préférés",
    title: "Best-sellers",
    href: "/boutique?tri=popularite",
    // Produits mis en avant par la créatrice d'abord, puis les plus vendus
    pick: (all) =>
      [...all]
        .filter(isAvailable)
        .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || b.popularity - a.popularity)
        .slice(0, 4),
  },
};

/** Section « Nouveautés » ou « Best-sellers » de l'accueil. */
export async function ProductSection({ kind, className }: { kind: Kind; className?: string }) {
  const { eyebrow, title, href, pick } = config[kind];
  const products = pick(await getAllProducts());
  if (!products.length) return null;
  return (
    <section className={className ?? "py-16 sm:py-24"}>
      <Container>
        <Reveal>
          <SectionTitle eyebrow={eyebrow} title={title} />
        </Reveal>
        <div className="mt-10">
          <ProductGrid products={products} />
        </div>
        <div className="mt-10 text-center">
          <Link href={href} className="text-sm underline underline-offset-4 hover:text-rose-fonce">
            Voir tout
          </Link>
        </div>
      </Container>
    </section>
  );
}
