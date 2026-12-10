import Link from "next/link";
import { defaultCategories } from "@/config/site";
import { Container } from "@/components/ui/container";
import { FabricPlaceholder } from "@/components/ui/fabric-placeholder";
import { Reveal } from "@/components/ui/reveal";
import { SectionTitle } from "@/components/ui/section-title";

/** Grille des catégories (défilement horizontal sur mobile). */
export function Categories() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <Reveal>
          <SectionTitle eyebrow="Nos matières" title="Trouvez votre voile" />
        </Reveal>
      </Container>
      <div className="mt-10 flex snap-x snap-mandatory scroll-px-5 sm:scroll-px-8 gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:px-8 lg:mx-auto lg:grid lg:max-w-7xl lg:grid-cols-4 lg:overflow-visible">
        {defaultCategories.map((cat, i) => (
          <Reveal key={cat.slug} delay={i * 60} className="w-[62%] shrink-0 snap-start sm:w-[38%] lg:w-auto">
            <Link href={`/boutique/${cat.slug}`} className="group block">
              <div className="aspect-[4/5] overflow-hidden rounded-2xl">
                <div className="h-full transition-transform duration-700 ease-out group-hover:scale-105">
                  <FabricPlaceholder tone={cat.tone} />
                </div>
              </div>
              <p className="mt-3 font-serif text-xl">{cat.name}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
