import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductGrid } from "@/components/shop/product-grid";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";
import { getAllProducts, getProductBySlug, isAvailable, similarProducts } from "@/lib/catalog";
import { productImageUrl } from "@/lib/images";
import { ProductDetails } from "./product-details";

type Props = PageProps<"/produit/[slug]">;

/** Toutes les fiches produits sont générées à l'avance (pages instantanées). */
export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const image = product.images[0];
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: `${product.name} · ${siteConfig.name}`,
      description: product.description.slice(0, 160),
      images: image ? [{ url: productImageUrl(image.storage_path), width: 800, height: 1000, alt: image.alt }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const similar = similarProducts(await getAllProducts(), product);

  // Données structurées pour Google (fiche produit enrichie)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.slice(0, 4).map((i) => new URL(productImageUrl(i.storage_path), siteConfig.url).toString()),
    brand: { "@type": "Brand", name: siteConfig.name },
    sku: product.variants[0]?.sku,
    offers: {
      "@type": "Offer",
      price: (product.price_cents / 100).toFixed(2),
      priceCurrency: "EUR",
      availability: isAvailable(product) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${siteConfig.url}/produit/${product.slug}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Container className="py-6 sm:py-10">
        <nav aria-label="Fil d'Ariane" className="mb-6 text-xs text-taupe">
          <ol className="flex flex-wrap items-center gap-1">
            <li><Link href="/" className="hover:text-encre">Accueil</Link></li>
            <ChevronRight className="size-3" aria-hidden />
            <li><Link href="/boutique" className="hover:text-encre">Boutique</Link></li>
            {product.category && (
              <>
                <ChevronRight className="size-3" aria-hidden />
                <li><Link href={`/boutique/${product.category.slug}`} className="hover:text-encre">{product.category.name}</Link></li>
              </>
            )}
          </ol>
        </nav>
        <ProductDetails product={product} />
      </Container>

      {similar.length > 0 && (
        <section className="mt-12 bg-creme py-14">
          <Container>
            <h2 className="mb-8 text-3xl sm:text-4xl">Vous aimerez aussi</h2>
            <ProductGrid products={similar} />
          </Container>
        </section>
      )}
    </>
  );
}
