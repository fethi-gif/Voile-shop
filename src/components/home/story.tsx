import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { FabricPlaceholder } from "@/components/ui/fabric-placeholder";
import { Reveal } from "@/components/ui/reveal";

/** Bloc « Notre histoire » de l'accueil. */
export function Story() {
  return (
    <section className="bg-creme py-16 sm:py-24">
      <Container className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <Reveal>
          <div className="aspect-square overflow-hidden rounded-3xl">
            <FabricPlaceholder tone="#cbb7a6" label="Atelier de préparation des commandes (photo provisoire)" />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-or">Notre histoire</p>
          <h2 className="text-3xl sm:text-4xl">Née d&apos;une recherche : le voile parfait</h2>
          <p className="mt-5 text-[15px] leading-7 text-taupe">
            Une matière qui ne glisse pas, qui respire, qui tombe joliment et dont la couleur
            s&apos;accorde avec tout. Ne le trouvant pas, nous avons décidé de le créer. Chaque
            commande est préparée à la main, avec soin.
          </p>
          <ButtonLink href="/notre-histoire" variant="secondary" className="mt-8">
            Lire notre histoire
          </ButtonLink>
        </Reveal>
      </Container>
    </section>
  );
}
