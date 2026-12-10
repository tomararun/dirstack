import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, Card, StatusBadge } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { ListingForm } from "@/components/admin/listing-form";
import { Button } from "@/components/ui/button";
import { loadDirectoryContext } from "@/lib/admin/listing-input";
import { formatDate } from "@/lib/utils";
import type { FAQ, PricingDetails } from "@/types";
import { deleteListing } from "../actions";

export const metadata: Metadata = { title: "Edit listing · Admin", robots: { index: false } };

export default async function EditListingPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { saved?: string };
}) {
  await requireAdmin();
  const listing = await prisma.listing.findUnique({
    where: { id: params.id },
    include: {
      directory: true,
      categories: { select: { id: true } },
      submittedBy: { select: { email: true, name: true } },
    },
  });
  if (!listing) notFound();
  const ctx = (await loadDirectoryContext(prisma, { id: listing.directoryId }))!;

  const attributes =
    listing.attributes && typeof listing.attributes === "object" && !Array.isArray(listing.attributes)
      ? Object.fromEntries(Object.entries(listing.attributes).map(([k, v]) => [k, v == null ? "" : String(v)]))
      : {};
  const isPublic = listing.status === "PUBLISHED" && listing.directory.status === "PUBLISHED";

  return (
    <>
      <AdminHeader
        title={listing.name}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <StatusBadge status={listing.status} />
            <span>{listing.directory.name}</span>
            <span>· updated {formatDate(listing.updatedAt.toISOString())}</span>
            {listing.submittedBy && (
              <span>
                · submitted by {listing.submittedBy.name || listing.submittedBy.email} ({listing.submittedBy.email})
              </span>
            )}
          </span>
        }
        back={{ href: `/admin/listings?directory=${listing.directory.slug}`, label: "Listings" }}
        actions={
          isPublic ? (
            <Link href={`/${listing.directory.slug}/${listing.slug}`} target="_blank">
              <Button variant="outline" className="gap-1.5">
                View on site
                <ExternalLink className="h-4 w-4" />
              </Button>
            </Link>
          ) : undefined
        }
      />

      <div className="space-y-6">
        <Card>
          <ListingForm
            saved={searchParams.saved === "created" ? "Listing created." : undefined}
            directory={{
              id: ctx.id,
              name: listing.directory.name,
              slug: ctx.slug,
              showPricing: ctx.showPricing,
              fields: ctx.fields,
              categories: ctx.categories,
            }}
            initial={{
              id: listing.id,
              name: listing.name,
              slug: listing.slug,
              description: listing.description,
              longDescription: listing.longDescription ?? "",
              websiteUrl: listing.websiteUrl,
              logo: listing.logo ?? "",
              screenshots: listing.screenshots,
              primaryCategoryId: listing.primaryCategoryId ?? "",
              categoryIds: listing.categories.map((c) => c.id),
              tags: listing.tags,
              pricing: listing.pricing?.toLowerCase() ?? "",
              pricingDetails: (listing.pricingDetails as PricingDetails | null) ?? null,
              features: listing.features,
              faq: (listing.faq as FAQ[] | null) ?? [],
              attributes,
              isFeatured: listing.isFeatured,
              isTrending: listing.isTrending,
              status: listing.status,
              rejectionReason: listing.rejectionReason ?? "",
            }}
          />
        </Card>

        <Card
          title="Delete listing"
          description="Permanently removes it, with its reviews and bookmarks. To take it off the site but keep it, set its status to Archived."
          className="border-destructive/30"
        >
          <ActionButton
            action={deleteListing}
            values={{ id: listing.id }}
            variant="destructive"
            size="default"
            confirm={`Permanently delete ${listing.name}? This cannot be undone.`}
          >
            Delete listing
          </ActionButton>
        </Card>
      </div>
    </>
  );
}
