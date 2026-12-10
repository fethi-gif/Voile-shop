import { Container } from "@/components/ui/container";
import { Markdown } from "@/components/ui/markdown";
import { SectionTitle } from "@/components/ui/section-title";
import type { ContentPage } from "@/lib/content";

/** Gabarit commun des pages d'information et des pages légales. */
export function ContentPageView({ page, eyebrow }: { page: ContentPage; eyebrow?: string }) {
  return (
    <>
      <div className="bg-creme py-14 sm:py-20">
        <Container>
          <SectionTitle as="h1" eyebrow={eyebrow} title={page.title} description={page.description} />
        </Container>
      </div>
      <Container className="max-w-3xl py-12 sm:py-16">
        <Markdown>{page.body}</Markdown>
      </Container>
    </>
  );
}
