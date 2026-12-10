import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPageView } from "@/components/content/content-page";
import { getContentPage } from "@/lib/content";

const SLUG = "guide-comment-porter-son-voile";

export function generateMetadata(): Metadata {
  const page = getContentPage("pages", SLUG);
  return page ? { title: page.title, description: page.description } : {};
}

export default function Page() {
  const page = getContentPage("pages", SLUG);
  if (!page) notFound();
  return <ContentPageView page={page} />;
}
