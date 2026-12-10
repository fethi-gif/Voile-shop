import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/container";
import { SectionTitle } from "@/components/ui/section-title";

export const metadata: Metadata = {
  title: "Contact",
  description: "Une question sur une commande, une matière ou une couleur ? Écrivez-nous.",
};

// Le formulaire de contact (enregistré en base + email) arrive en phase 2.
export default function ContactPage() {
  return (
    <>
      <div className="bg-creme py-14 sm:py-20">
        <Container>
          <SectionTitle
            as="h1"
            title="Nous contacter"
            description="Une question sur une commande, une matière ou une couleur ? Nous répondons à chaque message, en général sous 48 h."
          />
        </Container>
      </div>
      <Container className="max-w-xl py-14 text-center">
        <a
          href={`mailto:${siteConfig.contactEmail}`}
          className="inline-flex items-center gap-3 rounded-full border border-encre px-6 py-3 text-sm hover:bg-encre hover:text-blanc"
        >
          <Mail className="size-4" strokeWidth={1.5} />
          {siteConfig.contactEmail}
        </a>
        <p className="mt-6 text-sm text-taupe">
          Vous pouvez aussi nous écrire en message privé sur{" "}
          <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" className="text-rose-fonce underline underline-offset-4">
            Instagram
          </a>
          .
        </p>
      </Container>
    </>
  );
}
