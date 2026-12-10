import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPageView } from "@/components/content/content-page";
import { getContentPage, listContentSlugs } from "@/lib/content";

/** Toutes les pages légales sont générées à l'avance (pages statiques). */
export function generateStaticParams() {
  return listContentSlugs("legal").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = getContentPage("legal", slug);
  return page ? { title: page.title, description: page.description } : {};
}

export default async function LegalPage({ params }: PageProps<"/legal/[slug]">) {
  const { slug } = await params;
  const page = getContentPage("legal", slug);
  if (!page) notFound();
  return <ContentPageView page={page} eyebrow="Informations légales" />;
}
