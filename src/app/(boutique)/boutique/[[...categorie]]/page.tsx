import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductGrid, ProductGridSkeleton } from "@/components/shop/product-grid";
import { Container } from "@/components/ui/container";
import {
  COLOR_FAMILIES,
  PRICE_RANGES,
  SORTS,
  filterProducts,
  getAllProducts,
  getCategories,
  parseFilters,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { ShopToolbar } from "./filters";

type Props = PageProps<"/boutique/[[...categorie]]">;

export async function generateStaticParams() {
  const categories = await getCategories();
  return [{ categorie: [] }, ...categories.map((c) => ({ categorie: [c.slug] }))];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categorie } = await params;
  const category = (await getCategories()).find((c) => c.slug === categorie?.[0]);
  return category
    ? { title: `${category.name} — Voiles et hijabs`, description: category.description ?? `Découvrez nos ${category.name.toLowerCase()}.` }
    : { title: "Boutique — Tous nos voiles", description: "Jersey, mousseline, soie de Médine, modal, sous-voiles et accessoires." };
}

export default async function ShopPage({ params, searchParams }: Props) {
  const { categorie } = await params;
  if (categorie && categorie.length > 1) notFound();
  const categories = await getCategories();
  const current = categorie?.[0] ? categories.find((c) => c.slug === categorie[0]) : undefined;
  if (categorie?.[0] && !current) notFound();

  return (
    <>
      <div className="bg-creme pt-10 pb-8 sm:pt-14">
        <Container>
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.25em] text-or">Boutique</p>
          <h1 className="text-4xl sm:text-5xl">{current?.name ?? "Tous nos voiles"}</h1>
          {current?.description && <p className="mt-3 max-w-xl text-[15px] text-taupe">{current.description}</p>}
          {/* Catégories / matières */}
          <nav aria-label="Catégories" className="-mx-5 mt-6 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
            <ul className="flex gap-2">
              {[{ slug: "", name: "Tout" }, ...categories].map((c) => {
                const active = (current?.slug ?? "") === c.slug;
                return (
                  <li key={c.slug || "tout"} className="shrink-0">
                    <Link
                      href={c.slug ? `/boutique/${c.slug}` : "/boutique"}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block rounded-full border px-4 py-2 text-sm whitespace-nowrap transition-colors",
                        active ? "border-encre bg-encre text-blanc" : "border-sable-fonce bg-blanc hover:border-encre",
                      )}
                    >
                      {c.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </Container>
      </div>

      <Container className="py-8">
        <Suspense fallback={<ProductGridSkeleton />}>
          <Results category={current?.slug} searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

async function Results({ category, searchParams }: { category?: string; searchParams: Props["searchParams"] }) {
  const filters = parseFilters(await searchParams, category);
  const products = filterProducts(await getAllProducts(), filters);

  const options = {
    colors: Object.entries(COLOR_FAMILIES).map(([value, c]) => ({ value, label: c.label, hex: c.hex })),
    prices: PRICE_RANGES.map((p) => ({ value: p.value, label: p.label })),
    sorts: SORTS.map((s) => ({ value: s.value, label: s.label })),
  };

  return (
    <>
      <ShopToolbar options={options} resultCount={products.length} />
      <div className="mt-8">
        {products.length ? (
          <ProductGrid products={products} priorityCount={4} />
        ) : (
          <div className="rounded-2xl bg-creme px-6 py-16 text-center">
            <p className="font-serif text-2xl">Aucun article ne correspond</p>
            <p className="mt-2 text-sm text-taupe">
              {filters.q ? `Aucun résultat pour « ${filters.q} ». ` : ""}Essayez d&apos;autres filtres ou une autre recherche.
            </p>
            <Link href={category ? `/boutique/${category}` : "/boutique"} className="mt-5 inline-block text-sm underline underline-offset-4">
              Effacer les filtres
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
