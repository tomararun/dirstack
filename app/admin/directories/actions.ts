"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { DirectoryStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import type { FormState } from "@/lib/auth/actions";
import { ICON_NAMES } from "@/components/ui/dynamic-icon";
import {
  checked,
  colorSchema,
  directorySlugSchema,
  isUniqueViolation,
  jsonField,
  slugSchema,
  text,
  toFieldErrors,
} from "@/lib/admin/validation";
import { SCHEMA_TYPES } from "@/lib/admin/constants";

const fieldsSchema = z
  .array(
    z
      .object({
        key: z
          .string()
          .trim()
          .regex(/^[a-z][a-z0-9_]{0,39}$/, "Keys use lowercase letters, numbers and _, starting with a letter."),
        label: z.string().trim().min(1, "Give every field a label.").max(60),
        type: z.enum(["text", "number", "url", "select"]),
        options: z.array(z.string().trim().min(1).max(60)).max(50).optional(),
      })
      .refine((field) => field.type !== "select" || (field.options?.length ?? 0) > 0, {
        message: "A choice field needs at least one option.",
        path: ["options"],
      })
  )
  .max(20, "Use at most 20 custom fields.")
  .refine((fields) => new Set(fields.map((f) => f.key)).size === fields.length, "Each field key must be unique.");

const directorySchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(60),
  slug: directorySlugSchema,
  tagline: z.string().trim().max(120),
  description: z.string().trim().max(500),
  icon: z.enum(ICON_NAMES as [string, ...string[]]),
  color: colorSchema,
  itemSingular: z.string().trim().min(1, "Enter what one entry is called.").max(30),
  itemPlural: z.string().trim().min(1, "Enter the plural.").max(30),
  showPricing: z.boolean(),
  schemaType: z.enum(SCHEMA_TYPES as [string, ...string[]]),
  fields: fieldsSchema,
});

function touch() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function saveDirectory(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(formData, "id");

  const parsed = directorySchema.safeParse({
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    tagline: text(formData, "tagline"),
    description: text(formData, "description"),
    icon: text(formData, "icon"),
    color: text(formData, "color"),
    itemSingular: text(formData, "itemSingular"),
    itemPlural: text(formData, "itemPlural"),
    showPricing: checked(formData, "showPricing"),
    schemaType: text(formData, "schemaType"),
    fields: jsonField(formData, "fields") ?? [],
  });
  if (!parsed.success) return toFieldErrors(parsed.error);

  const { fields, ...rest } = parsed.data;
  const data = { ...rest, fields: fields as unknown as Prisma.InputJsonValue };

  let createdId: string | null = null;
  try {
    if (id) {
      await prisma.directory.update({ where: { id }, data });
    } else {
      const last = await prisma.directory.aggregate({ _max: { sortOrder: true } });
      const created = await prisma.directory.create({
        data: { ...data, status: "DRAFT", sortOrder: (last._max.sortOrder ?? -1) + 1 },
      });
      createdId = created.id;
    }
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { fieldErrors: { slug: "Another directory already uses this URL name." } };
    }
    throw error;
  }

  touch();
  if (createdId) redirect(`/admin/directories/${createdId}?saved=created`);
  return { success: "Saved." };
}

const STATUSES: DirectoryStatus[] = ["DRAFT", "PUBLISHED", "ARCHIVED"];

export async function setDirectoryStatus(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status") as DirectoryStatus;
  if (!STATUSES.includes(status)) return { error: "Unknown status." };

  const directory = await prisma.directory.findUnique({ where: { id } });
  if (!directory) return { error: "That directory no longer exists." };

  await prisma.directory.update({
    where: { id },
    data: {
      status,
      publishedAt: status === "PUBLISHED" ? directory.publishedAt ?? new Date() : directory.publishedAt,
      archivedAt: status === "ARCHIVED" ? new Date() : null,
    },
  });
  touch();
  return {};
}

export async function moveDirectory(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(formData, "id");
  const step = text(formData, "direction") === "up" ? -1 : 1;

  const all = await prisma.directory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true },
  });
  const index = all.findIndex((d) => d.id === id);
  const target = index + step;
  if (index === -1 || target < 0 || target >= all.length) return {};

  [all[index], all[target]] = [all[target], all[index]];
  await prisma.$transaction(
    all.map((d, order) => prisma.directory.update({ where: { id: d.id }, data: { sortOrder: order } }))
  );
  touch();
  return {};
}

export async function deleteDirectory(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(formData, "id");
  const count = await prisma.listing.count({ where: { directoryId: id } });
  if (count > 0) {
    return {
      error: `It still has ${count} listing${count === 1 ? "" : "s"}. Shut it down instead, or delete the listings first.`,
    };
  }
  await prisma.directory.delete({ where: { id } });
  touch();
  redirect("/admin/directories?deleted=1");
}

// --- categories ------------------------------------------------------------

const categorySchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(60),
  slug: slugSchema,
  description: z.string().trim().max(300),
  icon: z.enum(ICON_NAMES as [string, ...string[]]),
  color: colorSchema,
});

export async function saveCategory(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(formData, "id");
  const directoryId = text(formData, "directoryId");

  const parsed = categorySchema.safeParse({
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    description: text(formData, "description"),
    icon: text(formData, "icon"),
    color: text(formData, "color"),
  });
  if (!parsed.success) return toFieldErrors(parsed.error);

  try {
    if (id) {
      await prisma.category.update({ where: { id }, data: parsed.data });
    } else {
      const last = await prisma.category.aggregate({
        where: { directoryId },
        _max: { sortOrder: true },
      });
      await prisma.category.create({
        data: { ...parsed.data, directoryId, sortOrder: (last._max.sortOrder ?? -1) + 1 },
      });
    }
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { fieldErrors: { slug: "Another category in this directory uses this URL name." } };
    }
    throw error;
  }

  touch();
  if (!id) redirect(`/admin/directories/${directoryId}?saved=category#categories`);
  return { success: "Saved." };
}

export async function moveCategory(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(formData, "id");
  const step = text(formData, "direction") === "up" ? -1 : 1;

  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) return {};
  const all = await prisma.category.findMany({
    where: { directoryId: category.directoryId },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true },
  });
  const index = all.findIndex((c) => c.id === id);
  const target = index + step;
  if (target < 0 || target >= all.length) return {};

  [all[index], all[target]] = [all[target], all[index]];
  await prisma.$transaction(
    all.map((c, order) => prisma.category.update({ where: { id: c.id }, data: { sortOrder: order } }))
  );
  touch();
  return {};
}

export async function deleteCategory(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  // Listings stay; they just lose this category.
  await prisma.category.delete({ where: { id: text(formData, "id") } }).catch(() => null);
  touch();
  return {};
}
