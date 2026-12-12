import Image from "next/image";
import Link from "next/link";
import { isAvailable, totalStock, type Product } from "@/lib/catalog-shared";
import { productImageUrl } from "@/lib/images";
import { FavoriteButton } from "./favorite-button";
import { Price } from "./price";

const MAX_DOTS = 5;

/** Carte produit de la grille : photo (2e photo au survol), nom, prix, coloris. */
export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const [first, second] = product.images;
  const available = isAvailable(product);
  const stock = totalStock(product);

  return (
    <article className="group relative">
      <Link href={`/produit/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-creme">
          {first && (
            <Image
              src={productImageUrl(first.storage_path)}
              alt={first.alt || product.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              priority={priority}
              className="object-cover transition duration-700 ease-out group-hover:scale-105"
            />
          )}
          {second && (
            <Image
              src={productImageUrl(second.storage_path)}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-lg:hidden"
            />
          )}
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
            {!available ? (
              <span className="rounded-full bg-encre/80 px-2.5 py-1 text-[11px] text-blanc">Épuisé</span>
            ) : stock <= 5 ? (
              <span className="rounded-full bg-blanc/90 px-2.5 py-1 text-[11px]">Plus que {stock}</span>
            ) : product.is_new ? (
              <span className="rounded-full bg-blanc/90 px-2.5 py-1 text-[11px]">Nouveau</span>
            ) : null}
          </div>
        </div>
        <div className="mt-3 space-y-1 px-0.5">
          <h3 className="font-serif text-lg leading-tight sm:text-xl">{product.name}</h3>
          <Price cents={product.price_cents} compareCents={product.compare_at_price_cents} className="text-sm" />
          <div className="flex items-center gap-1.5 pt-1" aria-label={`${product.variants.length} coloris`}>
            {product.variants.slice(0, MAX_DOTS).map((v) => (
              <span
                key={v.id}
                title={v.color_name}
                className="size-3.5 rounded-full border border-encre/15"
                style={{ backgroundColor: v.color_hex }}
              />
            ))}
            {product.variants.length > MAX_DOTS && (
              <span className="text-xs text-taupe">+{product.variants.length - MAX_DOTS}</span>
            )}
          </div>
        </div>
      </Link>
      <FavoriteButton productId={product.id} productName={product.name} className="absolute top-2 right-2" />
    </article>
  );
}
