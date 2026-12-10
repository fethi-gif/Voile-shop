import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { FabricPlaceholder } from "@/components/ui/fabric-placeholder";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/utils";
import { removeFavoriteAction } from "../actions";
import { AccountHeading, AccountSkeleton } from "../ui";

export const metadata: Metadata = { title: "Mes favoris", robots: { index: false } };

export default function FavoritesPage() {
  return (
    <>
      <AccountHeading title="Mes favoris" description="Les voiles que vous avez mis de côté." />
      <Suspense fallback={<AccountSkeleton />}>
        <Favorites />
      </Suspense>
    </>
  );
}

type FavoriteRow = {
  product_id: string;
  products: { name: string; slug: string; price_cents: number } | null;
};

async function Favorites() {
  const user = await requireUser("/compte/favoris");
  const supabase = await createClient();
  const { data } = await supabase
    .from("favorites")
    .select("product_id, products(name, slug, price_cents)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .returns<FavoriteRow[]>();

  const favorites = (data ?? []).filter((f) => f.products);
  if (!favorites.length) {
    return (
      <div className="rounded-2xl bg-creme px-6 py-14 text-center">
        <p className="font-serif text-2xl">Aucun favori pour le moment</p>
        <p className="mt-2 text-sm text-taupe">Touchez le cœur sur une fiche produit pour l&apos;ajouter ici.</p>
        <ButtonLink href="/boutique" className="mt-6">
          Découvrir la boutique
        </ButtonLink>
      </div>
    );
  }

  // Les photos seront affichées à partir de la phase 3 (catalogue)
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {favorites.map(({ product_id, products: p }) => (
        <li key={product_id} className="relative">
          <Link href={`/produit/${p!.slug}`} className="block">
            <div className="aspect-[4/5] overflow-hidden rounded-2xl">
              <FabricPlaceholder />
            </div>
            <p className="mt-2 font-serif text-lg">{p!.name}</p>
            <p className="text-sm text-taupe">{formatPrice(p!.price_cents / 100)}</p>
          </Link>
          <form action={removeFavoriteAction} className="absolute top-2 right-2">
            <input type="hidden" name="product_id" value={product_id} />
            <button type="submit" aria-label={`Retirer ${p!.name} des favoris`} className="grid size-9 place-items-center rounded-full bg-blanc/90 shadow-sm">
              <X className="size-4" />
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
