import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { FabricPlaceholder } from "@/components/ui/fabric-placeholder";
import { Reveal } from "@/components/ui/reveal";
import { SectionTitle } from "@/components/ui/section-title";
import { getAllProducts, getCategories } from "@/lib/catalog";
import { productImageUrl } from "@/lib/images";

/** Grille des catégories (défilement horizontal sur mobile), illustrée par un de leurs produits. */
export async function Categories() {
  const [categories, products] = await Promise.all([getCategories(), getAllProducts()]);
  const coverOf = (categoryId: string) =>
    [...products]
      .filter((p) => p.category?.id === categoryId)
      .sort((a, b) => b.popularity - a.popularity)[0]?.images[0];

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <Reveal>
          <SectionTitle eyebrow="Nos matières" title="Trouvez votre voile" />
        </Reveal>
      </Container>
      <div className="mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:scroll-px-8 sm:px-8 lg:mx-auto lg:grid lg:max-w-7xl lg:grid-cols-4 lg:overflow-visible">
        {categories.map((cat, i) => {
          const cover = coverOf(cat.id);
          return (
            <Reveal key={cat.id} delay={i * 60} className="w-[62%] shrink-0 snap-start sm:w-[38%] lg:w-auto">
              <Link href={`/boutique/${cat.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-creme">
                  {cover ? (
                    <Image
                      src={productImageUrl(cover.storage_path)}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 25vw, 60vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <FabricPlaceholder />
                  )}
                </div>
                <p className="mt-3 font-serif text-xl">{cat.name}</p>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
