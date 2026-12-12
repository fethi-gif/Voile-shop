import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminHeader, EmptyState, PrimaryLink } from "@/components/admin/ui";
import { productImageUrl } from "@/lib/images";
import { createClient } from "@/lib/supabase/server";
import { cn, formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Produits & stock" };

type Row = {
  id: string; name: string; price_cents: number; is_visible: boolean; is_featured: boolean; is_demo: boolean;
  category: { name: string } | null;
  variants: { stock: number; low_stock_threshold: number; is_active: boolean }[];
  images: { storage_path: string; position: number }[];
};

export default async function ProductsPage({ searchParams }: PageProps<"/admin/produits">) {
  const { q } = await searchParams;
  const search = typeof q === "string" ? q.trim().toLowerCase() : "";
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("id, name, price_cents, is_visible, is_featured, is_demo, category:categories(name), variants:product_variants(stock, low_stock_threshold, is_active), images:product_images(storage_path, position)")
    .order("created_at", { ascending: false })
    .returns<Row[]>();
  const products = (data ?? []).filter((p) => !search || p.name.toLowerCase().includes(search));

  return (
    <>
      <AdminHeader title="Produits & stock" description={`${products.length} produit${products.length > 1 ? "s" : ""}`}>
        <PrimaryLink href="/admin/produits/nouveau"><Plus className="size-4" /> Nouveau produit</PrimaryLink>
      </AdminHeader>
      <form role="search" className="mb-4 max-w-sm">
        <label htmlFor="q" className="sr-only">Rechercher un produit</label>
        <input id="q" name="q" type="search" defaultValue={search} placeholder="Rechercher un produit…" className="h-10 w-full rounded-full border border-sable-fonce bg-blanc px-4 text-sm focus:border-encre focus:outline-none" />
      </form>

      {!products.length ? (
        <EmptyState>Aucun produit. Cliquez sur « Nouveau produit » pour commencer.</EmptyState>
      ) : (
        <ul className="divide-y divide-sable overflow-hidden rounded-2xl border border-sable bg-blanc">
          {products.map((p) => {
            const active = p.variants.filter((v) => v.is_active);
            const stock = active.reduce((n, v) => n + v.stock, 0);
            const alerts = active.filter((v) => v.stock <= v.low_stock_threshold).length;
            const cover = [...p.images].sort((a, b) => a.position - b.position)[0];
            return (
              <li key={p.id}>
                <Link href={`/admin/produits/${p.id}`} className="flex items-center gap-4 p-3 hover:bg-creme/40 sm:p-4">
                  <span className="relative block aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-lg bg-creme">
                    {cover && <Image src={productImageUrl(cover.storage_path)} alt="" fill sizes="56px" className="object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{p.name}</span>
                    <span className="block text-xs text-taupe">
                      {p.category?.name ?? "Sans catégorie"} · {active.length} coloris
                      {!p.is_visible && " · masqué"}
                      {p.is_featured && " · mis en avant"}
                      {p.is_demo && " · démo"}
                    </span>
                  </span>
                  <span className="hidden text-right text-sm sm:block">
                    <span className={cn("block font-medium", stock === 0 && "text-erreur")}>{stock === 0 ? "Rupture" : `${stock} en stock`}</span>
                    {alerts > 0 && stock > 0 && <span className="block text-xs text-or">{alerts} coloris en stock faible</span>}
                  </span>
                  <span className="w-20 text-right text-sm font-medium">{formatPrice(p.price_cents / 100)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
