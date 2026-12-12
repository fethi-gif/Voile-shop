"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createLabelForOrder } from "@/lib/admin/labels";
import { requireAdmin } from "@/lib/auth";

const ids = z.array(z.uuid()).min(1).max(100);

/** Crée les étiquettes d'une ou plusieurs commandes. */
export async function createLabelsAction(orderIds: string[]) {
  await requireAdmin();
  const parsed = ids.safeParse(orderIds);
  if (!parsed.success) return { created: 0, errors: ["Sélection invalide."] };
  let created = 0;
  const errors: string[] = [];
  for (const id of parsed.data) {
    const res = await createLabelForOrder(id);
    if (res.ok) created++;
    else errors.push(res.message);
  }
  revalidatePath("/admin/commandes");
  revalidatePath("/admin");
  for (const id of parsed.data) revalidatePath(`/admin/commandes/${id}`);
  return { created, errors };
}
