import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getDirectoryBySlug,
  getListingBySlug,
  getReviewsByListing,
  getSimilarListings,
} from "@/lib/db/queries";
import { ListingDetail } from "@/components/listings/listing-detail";
import { siteUrl } from "@/lib/site";

interface Props {
  params: { directory: string; slug: string };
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

export default async function ListingPage({ params }: Props) {
  const listing = await getListingBySlug(params.directory, params.slug);
  if (!listing) notFound();

  const [directory, reviews, similar] = await Promise.all([
    getDirectoryBySlug(params.directory),
    getReviewsByListing(listing.id),
    getSimilarListings(listing),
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
      <ListingDetail tool={listing} reviews={reviews} similarTools={similar} />
    </>
  );
}
