"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import type { FormState } from "@/lib/auth/actions";
import { checked, isUniqueViolation, slugSchema, text, toFieldErrors } from "@/lib/admin/validation";

const collectionSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(80),
  slug: slugSchema,
  description: z.string().trim().max(500),
  isFeatured: z.boolean(),
  isPopular: z.boolean(),
  listingIds: z.array(z.string()).max(200, "Use at most 200 listings per collection."),
});

function touch() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function saveCollection(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(formData, "id");
  const parsed = collectionSchema.safeParse({
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    description: text(formData, "description"),
    isFeatured: checked(formData, "isFeatured"),
    isPopular: checked(formData, "isPopular"),
    listingIds: Array.from(new Set(formData.getAll("listingIds").map(String))),
  });
  if (!parsed.success) return toFieldErrors(parsed.error);

  const { listingIds, ...data } = parsed.data;
  // Only ids that really exist, so a stale form can't break the save.
  const valid = await prisma.listing.findMany({ where: { id: { in: listingIds } }, select: { id: true } });

  let createdId: string | null = null;
  try {
    if (id) {
      await prisma.collection.update({ where: { id }, data: { ...data, listings: { set: valid } } });
    } else {
      const created = await prisma.collection.create({ data: { ...data, listings: { connect: valid } } });
      createdId = created.id;
    }
  } catch (error) {
    if (isUniqueViolation(error)) return { fieldErrors: { slug: "Another collection already uses this URL name." } };
    throw error;
  }

  touch();
  if (createdId) redirect(`/admin/collections/${createdId}?saved=created`);
  return { success: "Saved." };
}

export async function deleteCollection(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  await prisma.collection.delete({ where: { id: text(formData, "id") } }).catch(() => null);
  touch();
  redirect("/admin/collections?deleted=1");
}
