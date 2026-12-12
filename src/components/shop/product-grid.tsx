import type { Product } from "@/lib/catalog-shared";
import { ProductCard } from "./product-card";

export function ProductGrid({ products, priorityCount = 0 }: { products: Product[]; priorityCount?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className="grid animate-pulse grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4" aria-label="Chargement des produits…">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <div className="aspect-[4/5] rounded-2xl bg-creme" />
          <div className="mt-3 h-5 w-2/3 rounded bg-creme" />
          <div className="mt-2 h-4 w-1/3 rounded bg-creme" />
        </li>
      ))}
    </ul>
  );
}
