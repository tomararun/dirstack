import { prisma } from "@/lib/db/prisma";

/**
 * Recounts the rating average, review count and bookmark count stored on each
 * listing. Called after anything that adds or removes reviews or bookmarks,
 * so the stored numbers always match the rows behind them.
 */
export async function recomputeListingStats(listingIds: Iterable<string>): Promise<void> {
  for (const listingId of Array.from(new Set(listingIds))) {
    const [reviews, bookmarkCount] = await Promise.all([
      prisma.review.aggregate({ where: { listingId }, _avg: { rating: true }, _count: true }),
      prisma.bookmark.count({ where: { listingId } }),
    ]);
    await prisma.listing
      .update({
        where: { id: listingId },
        data: {
          ratingAvg: reviews._avg.rating ?? 0,
          reviewCount: reviews._count,
          bookmarkCount,
        },
      })
      .catch(() => null); // the listing may have been deleted meanwhile
  }
}

/**
 * Deletes a user and fixes the counters on every listing they had reviewed
 * or bookmarked. Use this instead of prisma.user.delete.
 */
export async function deleteUserAndRecount(userId: string): Promise<void> {
  const [reviews, bookmarks] = await Promise.all([
    prisma.review.findMany({ where: { userId }, select: { listingId: true } }),
    prisma.bookmark.findMany({ where: { userId }, select: { listingId: true } }),
  ]);
  await prisma.user.delete({ where: { id: userId } });
  await recomputeListingStats([...reviews, ...bookmarks].map((row) => row.listingId));
}
