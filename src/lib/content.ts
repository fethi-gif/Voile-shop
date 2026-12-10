import fs from "node:fs";
import path from "node:path";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/utils";

/**
 * Lecture des textes des pages d'info et légales (fichiers Markdown dans src/content).
 * À partir de la phase 7, ces textes seront modifiables depuis l'espace créatrice :
 * ces fichiers serviront alors de contenu initial.
 */
export type ContentPage = {
  slug: string;
  title: string;
  description: string;
  body: string;
};

const CONTENT_DIR = path.join(process.cwd(), "src", "content");

/** Variables remplacées dans les textes : {{freeShippingThreshold}}, etc. */
const variables: Record<string, string> = {
  freeShippingThreshold: formatPrice(siteConfig.shipping.freeShippingThreshold),
  colissimoPrice: formatPrice(siteConfig.shipping.colissimoPrice),
  mondialRelayPrice: formatPrice(siteConfig.shipping.mondialRelayPrice),
  shopName: siteConfig.name,
};

function parse(slug: string, raw: string): ContentPage {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  if (match) {
    for (const line of match[1].split("\n")) {
      const [key, ...rest] = line.split(":");
      if (key && rest.length) meta[key.trim()] = rest.join(":").trim();
    }
  }
  const body = (match ? match[2] : raw).replace(/\{\{(\w+)\}\}/g, (_, k) => variables[k] ?? "");
  return { slug, title: meta.title ?? slug, description: meta.description ?? "", body };
}

export function getContentPage(folder: "pages" | "legal", slug: string): ContentPage | null {
  // Sécurité : on n'accepte que des slugs simples (pas de « ../ »)
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = path.join(CONTENT_DIR, folder, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  return parse(slug, fs.readFileSync(file, "utf-8"));
}

export function listContentSlugs(folder: "pages" | "legal"): string[] {
  return fs
    .readdirSync(path.join(CONTENT_DIR, folder))
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
}
