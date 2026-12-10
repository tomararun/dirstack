"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import type { FormState } from "@/lib/auth/actions";
import { text } from "@/lib/admin/validation";
import { deleteUserAndRecount } from "@/lib/listings/stats";

export async function setUserRole(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const id = text(formData, "id");
  const role = text(formData, "role");
  if (role !== "ADMIN" && role !== "USER") return { error: "Unknown role." };
  if (id === me.id) return { error: "You can't change your own role." };

  const user = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  if (!user) return { error: "This user no longer exists." };

  // Applies on their next page load: sessions re-read the role every request.
  await prisma.user.update({ where: { id }, data: { role } });
  revalidatePath("/admin", "layout");
  return {};
}

export async function deleteUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const id = text(formData, "id");
  if (id === me.id) return { error: "Delete your own account from your dashboard." };

  const user = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  if (!user) return {};
  if (user.role === "ADMIN") return { error: "Remove their admin role first." };

  // Their bookmarks and reviews go with them (and listing counters are
  // fixed); listings they submitted stay.
  await deleteUserAndRecount(id);
  revalidatePath("/admin", "layout");
  return {};
}
