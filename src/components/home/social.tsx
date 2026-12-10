import { siteConfig } from "@/config/site";
import { buttonClasses } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionTitle } from "@/components/ui/section-title";

/** Invitation à suivre la marque sur Instagram et TikTok. */
export function Social() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <Reveal>
          <SectionTitle
            eyebrow="@ suivez-nous"
            title="Inspirations & tutoriels"
            description="Nouveautés en avant-première, idées de drapés et coulisses de la marque."
          />
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" className={buttonClasses()}>
              Instagram
            </a>
            <a href={siteConfig.social.tiktok} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "secondary" })}>
              TikTok
            </a>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
