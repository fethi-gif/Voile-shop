import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/server";
import { CategoryList, NewCategory } from "./category-forms";

export const metadata: Metadata = { title: "Catégories" };

export default async function CategoriesPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("id, name, slug, description, is_visible, products(count)").order("position");
  const categories = (data ?? []).map((c) => ({
    ...c,
    products: (c.products as unknown as { count: number }[])[0]?.count ?? 0,
  }));
  return (
    <>
      <AdminHeader title="Catégories" description="L'ordre choisi ici est celui de la boutique." />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <CategoryList categories={categories} />
        <NewCategory />
      </div>
    </>
  );
}
