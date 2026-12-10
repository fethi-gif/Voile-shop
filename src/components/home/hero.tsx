import { ButtonLink } from "@/components/ui/button";
import { FabricPlaceholder } from "@/components/ui/fabric-placeholder";

/**
 * Bannière principale de l'accueil.
 * Les textes et l'image deviendront modifiables depuis l'admin (phase 7).
 */
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-creme">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 pt-8 pb-14 sm:px-8 md:grid-cols-2 md:py-20">
        <div className="order-2 animate-fade-up md:order-1">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-or">Nouvelle collection</p>
          <h1 className="text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-7xl">
            La douceur
            <br />
            <em className="font-normal text-rose-fonce">au quotidien</em>
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-7 text-taupe">
            Des voiles en jersey, mousseline et soie de Médine, aux couleurs choisies avec soin.
            Légers, opaques et faciles à porter.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/boutique" size="lg">
              Découvrir la boutique
            </ButtonLink>
            <ButtonLink href="/guide-comment-porter-son-voile" variant="secondary" size="lg">
              Comment le porter
            </ButtonLink>
          </div>
        </div>
        <div className="order-1 md:order-2">
          <div className="relative mx-auto aspect-[4/5] max-w-[15rem] sm:max-w-sm md:max-w-md overflow-hidden rounded-t-[999px] rounded-b-3xl shadow-xl shadow-encre/10">
            <FabricPlaceholder tone="#d9bfb3" label="Voile drapé couleur vieux rose (photo provisoire)" />
          </div>
        </div>
      </div>
    </section>
  );
}
