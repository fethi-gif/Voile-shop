import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink, Trash2 } from "lucide-react";
import { AdminHeader } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import { deleteProductAction } from "../actions";
import { ImagesManager, type ManagedImage } from "../images-manager";
import { ProductForm, type EditableProduct } from "../product-form";
import { DeleteProductButton } from "./delete-button";

export const metadata: Metadata = { title: "Modifier le produit" };

type DbVariant = EditableProduct["variants"][number] & { id: string; position: number };
type Row = Omit<EditableProduct, "variants"> & {
  id: string;
  slug: string;
  variants: DbVariant[];
  images: ManagedImage[];
};

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/produits/[id]">) {
  const [{ id }, { cree }] = await Promise.all([params, searchParams]);
  const supabase = await createClient();
  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("id, slug, name, description, category_id, material, dimensions, care, price_cents, compare_at_price_cents, is_visible, is_featured, variants:product_variants(id, color_name, color_hex, color_family, sku, stock, low_stock_threshold, is_active, position), images:product_images(id, storage_path, alt, variant_id, position)")
      .eq("id", id)
      .maybeSingle<Row>(),
    supabase.from("categories").select("id, name").order("position"),
  ]);
  if (!product) notFound();
  product.variants.sort((a, b) => a.position - b.position);
  product.images.sort((a, b) => a.position - b.position);

  return (
    <>
      <Link href="/admin/produits" className="mb-4 inline-flex items-center gap-1 text-sm text-taupe hover:text-encre">
        <ChevronLeft className="size-4" /> Produits
      </Link>
      <AdminHeader title={product.name}>
        <a href={`/produit/${product.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-encre px-4 text-sm font-medium hover:bg-encre hover:text-blanc">
          Voir dans la boutique <ExternalLink className="size-4" />
        </a>
      </AdminHeader>
      {cree && (
        <p role="status" className="mb-6 rounded-xl bg-succes/10 px-4 py-3 text-sm text-succes">
          Produit créé ! Ajoutez maintenant ses photos ci-dessous.
        </p>
      )}
      <div className="space-y-6">
        <ImagesManager productId={product.id} initial={product.images} variants={product.variants.map((v) => ({ id: v.id, color_name: v.color_name }))} />
        <ProductForm product={product} categories={categories ?? []} />
        <form action={deleteProductAction} className="rounded-2xl border border-erreur/30 bg-blanc p-5">
          <input type="hidden" name="id" value={product.id} />
          <h2 className="font-serif text-xl">Supprimer le produit</h2>
          <p className="mt-1 mb-4 text-sm text-taupe">
            Définitif. Les commandes passées restent intactes. Pour le retirer temporairement de la boutique, décochez plutôt « Visible ».
          </p>
          <DeleteProductButton><Trash2 className="size-4" /> Supprimer définitivement</DeleteProductButton>
        </form>
      </div>
    </>
  );
}
