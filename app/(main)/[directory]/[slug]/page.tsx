import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getDirectoryBySlug,
  getListingBySlug,
  getReviewsByListing,
  getSimilarListings,
} from "@/lib/db/queries";
import { ListingDetail, type ReviewViewer } from "@/components/listings/listing-detail";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { siteUrl } from "@/lib/site";

interface Props {
  params: { directory: string; slug: string };
  searchParams: { tab?: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const listing = await getListingBySlug(params.directory, params.slug);
  // notFound() here (before streaming starts) is what makes the response a real 404.
  if (!listing) notFound();
  return {
    title: `${listing.name} - ${listing.directory.name}`,
    description: listing.description,
    alternates: { canonical: `/${listing.directory.slug}/${listing.slug}` },
    openGraph: {
      title: listing.name,
      description: listing.description,
      images: listing.screenshots[0] ? [listing.screenshots[0]] : undefined,
    },
  };
}

async function viewerFor(listingId: string): Promise<{ viewer: ReviewViewer; saved: boolean }> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) return { viewer: { state: "signed-out" }, saved: false };

  const [user, listing, review, bookmark] = await Promise.all([
    prisma.user.findUnique({ where: { id: sessionUser.id }, select: { emailVerified: true } }),
    prisma.listing.findUnique({ where: { id: listingId }, select: { submittedById: true } }),
    prisma.review.findUnique({
      where: { listingId_userId: { listingId, userId: sessionUser.id } },
      select: { id: true, rating: true, title: true, content: true },
    }),
    prisma.bookmark.findUnique({
      where: { userId_listingId: { userId: sessionUser.id, listingId } },
      select: { listingId: true },
    }),
  ]);
  const saved = Boolean(bookmark);
  if (!user?.emailVerified) return { viewer: { state: "unverified" }, saved };
  if (listing?.submittedById === sessionUser.id) {
    return { viewer: { state: "own-listing", userId: sessionUser.id }, saved };
  }
  return { viewer: { state: "can-review", userId: sessionUser.id, existing: review ?? undefined }, saved };
}

export default async function ListingPage({ params, searchParams }: Props) {
  const listing = await getListingBySlug(params.directory, params.slug);
  if (!listing) notFound();

  const [directory, reviews, similar, { viewer, saved }] = await Promise.all([
    getDirectoryBySlug(params.directory),
    getReviewsByListing(listing.id),
    getSimilarListings(listing),
    viewerFor(listing.id),
  ]);

  const structuredData: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": directory?.schemaType || "Thing",
    name: listing.name,
    description: listing.description,
    url: `${siteUrl}/${listing.directory.slug}/${listing.slug}`,
    sameAs: listing.websiteUrl,
  };
  if (listing.logo) structuredData.image = listing.logo;
  // Only claim a rating when real reviews back it.
  if (listing.reviewCount > 0) {
    structuredData.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: listing.rating,
      reviewCount: listing.reviewCount,
    };
  }

  return (
    <>
      <script
        type="application/ld+json"
        // "<" is escaped so listing text can never close the script tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <ListingDetail
        tool={listing}
        reviews={reviews}
        similarTools={similar}
        viewer={viewer}
        savedByViewer={saved}
        path={`/${listing.directory.slug}/${listing.slug}`}
        initialTab={searchParams.tab === "reviews" ? "reviews" : undefined}
      />
    </>
  );
}
