"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { recomputeListingStats } from "@/lib/listings/stats";

export type BookmarkResult =
  | { status: "signin" }
  | { status: "missing" }
  | { status: "ok"; bookmarked: boolean };

/** Saves or un-saves a published listing for the signed-in user. */
export async function toggleBookmark(listingId: string): Promise<BookmarkResult> {
  const user = await getSessionUser();
  if (!user) return { status: "signin" };

  const listing = await prisma.listing.findFirst({
    where: { id: String(listingId), status: "PUBLISHED", directory: { status: "PUBLISHED" } },
    select: { id: true },
  });
  if (!listing) return { status: "missing" };

  const key = { userId_listingId: { userId: user.id, listingId: listing.id } };
  const existing = await prisma.bookmark.findUnique({ where: key });
  if (existing) {
    await prisma.bookmark.delete({ where: key }).catch(() => null);
  } else {
    // upsert: two quick clicks must not fail on the unique key
    await prisma.bookmark.upsert({ where: key, create: { userId: user.id, listingId: listing.id }, update: {} });
  }
  await recomputeListingStats([listing.id]);
  revalidatePath("/dashboard");
  return { status: "ok", bookmarked: !existing };
}
