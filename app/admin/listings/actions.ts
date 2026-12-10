"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ListingStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import type { FormState } from "@/lib/auth/actions";
import { checked, isUniqueViolation, jsonField, lines, list, text } from "@/lib/admin/validation";
import { loadDirectoryContext, parseListing } from "@/lib/admin/listing-input";
import { LISTING_STATUSES } from "@/lib/admin/constants";

function touch() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function saveListing(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(formData, "id");

  const existing = id ? await prisma.listing.findUnique({ where: { id } }) : null;
  if (id && !existing) return { error: "This listing no longer exists." };

  const ctx = await loadDirectoryContext(prisma, { id: existing?.directoryId ?? text(formData, "directoryId") });
  if (!ctx) return { error: "Choose a directory." };

  const attributes: Record<string, string> = {};
  for (const field of ctx.fields) attributes[field.key] = text(formData, `attr_${field.key}`);

  const result = parseListing(
    {
      name: text(formData, "name"),
      slug: text(formData, "slug"),
      description: text(formData, "description"),
      longDescription: text(formData, "longDescription"),
      websiteUrl: text(formData, "websiteUrl"),
      logo: text(formData, "logo"),
      screenshots: lines(formData.get("screenshots")),
      primaryCategoryId: text(formData, "primaryCategoryId"),
      categoryIds: formData.getAll("categoryIds").map(String),
      tags: list(formData.get("tags")),
      pricing: text(formData, "pricing"),
      pricingDetails: jsonField(formData, "pricingDetails"),
      features: lines(formData.get("features")),
      faq: jsonField(formData, "faq"),
      attributes,
      isFeatured: checked(formData, "isFeatured"),
      isTrending: checked(formData, "isTrending"),
      status: text(formData, "status"),
      rejectionReason: text(formData, "rejectionReason"),
    },
    ctx
  );
  if (!result.ok) {
    return { fieldErrors: result.fieldErrors, error: "Some fields need attention. Check the messages below." };
  }

  const { categoryIds, ...data } = result.data;
  const publishedAt =
    data.status === "PUBLISHED" ? existing?.publishedAt ?? new Date() : existing?.publishedAt ?? null;

  let createdId: string | null = null;
  try {
    if (existing) {
      await prisma.listing.update({
        where: { id: existing.id },
        data: { ...data, publishedAt, categories: { set: categoryIds.map((cid) => ({ id: cid })) } },
      });
    } else {
      const created = await prisma.listing.create({
        data: {
          ...data,
          publishedAt,
          directoryId: ctx.id,
          categories: { connect: categoryIds.map((cid) => ({ id: cid })) },
        },
      });
      createdId = created.id;
    }
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { fieldErrors: { slug: "Another listing in this directory already uses this URL name." } };
    }
    throw error;
  }

  touch();
  if (createdId) redirect(`/admin/listings/${createdId}?saved=created`);
  return { success: "Saved." };
}

export async function setListingStatus(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status") as ListingStatus;
  if (!LISTING_STATUSES.includes(status as (typeof LISTING_STATUSES)[number])) {
    return { error: "Unknown status." };
  }
  const listing = await prisma.listing.findUnique({ where: { id }, select: { publishedAt: true } });
  if (!listing) return { error: "This listing no longer exists." };

  await prisma.listing.update({
    where: { id },
    data: {
      status,
      publishedAt: status === "PUBLISHED" ? listing.publishedAt ?? new Date() : listing.publishedAt,
      ...(status !== "REJECTED" ? { rejectionReason: null } : {}),
    },
  });
  touch();
  return {};
}

export async function deleteListing(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  await prisma.listing.delete({ where: { id: text(formData, "id") } }).catch(() => null);
  touch();
  redirect("/admin/listings?deleted=1");
}
