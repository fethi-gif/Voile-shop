"use client";

import { useEffect, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toggleFavoriteAction } from "@/lib/favorites-actions";
import { useFavorites } from "@/lib/favorites-store";
import { cn } from "@/lib/utils";

/** Cœur « ajouter aux favoris ». Sans compte, propose de se connecter. */
export function FavoriteButton({
  productId,
  productName,
  className,
  size = "sm",
}: {
  productId: string;
  productName: string;
  className?: string;
  size?: "sm" | "lg";
}) {
  const { ids, load, set } = useFavorites();
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const active = ids.has(productId);

  useEffect(() => {
    void load();
  }, [load]);

  const toggle = () =>
    startTransition(async () => {
      set(productId, !active); // affichage immédiat
      const result = await toggleFavoriteAction(productId);
      if ("needLogin" in result) {
        set(productId, false);
        router.push(`/connexion?suivant=${encodeURIComponent(pathname)}`);
        return;
      }
      set(productId, result.favorite);
    });

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault(); // la carte produit est un lien
        toggle();
      }}
      disabled={pending}
      aria-pressed={active}
      aria-label={active ? `Retirer ${productName} des favoris` : `Ajouter ${productName} aux favoris`}
      className={cn(
        "grid place-items-center rounded-full transition-transform active:scale-90",
        size === "sm" ? "size-9 bg-blanc/90 shadow-sm backdrop-blur" : "size-12 border border-sable-fonce hover:bg-creme",
        className,
      )}
    >
      <Heart
        className={cn(size === "sm" ? "size-4" : "size-5", active && "fill-rose-fonce text-rose-fonce")}
        strokeWidth={1.5}
      />
    </button>
  );
}
