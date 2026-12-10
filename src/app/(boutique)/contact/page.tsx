import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/container";
import { SectionTitle } from "@/components/ui/section-title";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Une question sur une commande, une matière ou une couleur ? Écrivez-nous.",
};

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
      <Container className="grid max-w-5xl gap-12 py-14 md:grid-cols-[2fr_1fr]">
        <ContactForm />
        <aside className="space-y-4 text-sm leading-6 text-taupe">
          <p className="font-serif text-xl text-encre">Autres moyens</p>
          <a href={`mailto:${siteConfig.contactEmail}`} className="flex items-center gap-2 text-encre underline underline-offset-4">
            <Mail className="size-4" strokeWidth={1.5} />
            {siteConfig.contactEmail}
          </a>
          <p>
            Ou en message privé sur{" "}
            <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" className="text-rose-fonce underline underline-offset-4">
              Instagram
            </a>
            .
          </p>
          <p>
            Une question sur la livraison ou les retours ? La réponse est peut-être déjà dans notre{" "}
            <a href="/faq" className="text-rose-fonce underline underline-offset-4">FAQ</a>.
          </p>
        </aside>
      </Container>
    </>
  );
}
