"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireUser } from "@/lib/auth/session";
import type { FormState } from "@/lib/auth/actions";
import { text, toFieldErrors } from "@/lib/admin/validation";
import { recomputeListingStats } from "@/lib/listings/stats";

const DAILY_LIMIT = 20;

const reviewSchema = z.object({
  rating: z.coerce
    .number({ invalid_type_error: "Choose a rating." })
    .int("Choose a rating.")
    .min(1, "Choose a rating from 1 to 5 stars.")
    .max(5, "Choose a rating from 1 to 5 stars."),
  title: z.string().trim().min(1, "Give your review a title.").max(120, "Keep the title under 120 characters."),
  content: z
    .string()
    .trim()
    .min(10, "Write at least a sentence (10 characters).")
    .max(3000, "Keep the review under 3,000 characters."),
});

async function publicListing(listingId: string) {
  return prisma.listing.findFirst({
    where: { id: listingId, status: "PUBLISHED", directory: { status: "PUBLISHED" } },
    select: { id: true, slug: true, submittedById: true, directory: { select: { slug: true } } },
  });
}

export async function saveReview(_prev: FormState, formData: FormData): Promise<FormState> {
  const sessionUser = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: sessionUser.id },
    select: { id: true, emailVerified: true },
  });
  if (!user.emailVerified) return { error: "Confirm your email address before writing reviews." };

  const listing = await publicListing(text(formData, "listingId"));
  if (!listing) return { error: "This listing is no longer available." };
  if (listing.submittedById === user.id) return { error: "You can't review a listing you submitted." };

  const parsed = reviewSchema.safeParse({
    rating: formData.get("rating") ?? "",
    title: text(formData, "title"),
    content: text(formData, "content"),
  });
  if (!parsed.success) return toFieldErrors(parsed.error);

  const key = { listingId_userId: { listingId: listing.id, userId: user.id } };
  const existing = await prisma.review.findUnique({ where: key, select: { id: true } });
  if (!existing) {
    const recent = await prisma.review.count({
      where: { userId: user.id, createdAt: { gt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    });
    if (recent >= DAILY_LIMIT) return { error: "You've written a lot of reviews today. Please try again tomorrow." };
  }

  await prisma.review.upsert({
    where: key,
    create: { ...parsed.data, listingId: listing.id, userId: user.id },
    update: parsed.data,
  });
  await recomputeListingStats([listing.id]);
  revalidatePath(`/${listing.directory.slug}/${listing.slug}`);
  return { success: existing ? "Your review was updated." : "Thanks! Your review is posted." };
}

export async function deleteReview(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const review = await prisma.review.findUnique({
    where: { id: text(formData, "id") },
    include: { listing: { select: { id: true, slug: true, directory: { select: { slug: true } } } } },
  });
  if (!review) return {};
  if (review.userId !== user.id && user.role !== "ADMIN") return { error: "You can only delete your own reviews." };

  await prisma.review.delete({ where: { id: review.id } }).catch(() => null);
  await recomputeListingStats([review.listing.id]);
  revalidatePath(`/${review.listing.directory.slug}/${review.listing.slug}`);
  revalidatePath("/admin", "layout");
  return { success: "Review deleted." };
}
