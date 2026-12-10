import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, Card } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { CollectionForm } from "@/components/admin/collection-form";
import { getPickableListings } from "@/lib/admin/queries";
import { deleteCollection } from "../actions";

export const metadata: Metadata = { title: "Edit collection · Admin", robots: { index: false } };

export default async function EditCollectionPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { saved?: string };
}) {
  await requireAdmin();
  const [collection, listings] = await Promise.all([
    prisma.collection.findUnique({
      where: { id: params.id },
      include: { listings: { select: { id: true }, orderBy: { name: "asc" } } },
    }),
    getPickableListings(),
  ]);
  if (!collection) notFound();

  return (
    <>
      <AdminHeader title={collection.name} back={{ href: "/admin/collections", label: "Collections" }} />
      <div className="space-y-6">
        <Card>
          <CollectionForm
            listings={listings}
            saved={searchParams.saved === "created" ? "Collection created." : undefined}
            initial={{
              id: collection.id,
              name: collection.name,
              slug: collection.slug,
              description: collection.description,
              isFeatured: collection.isFeatured,
              isPopular: collection.isPopular,
              listingIds: collection.listings.map((l) => l.id),
            }}
          />
        </Card>
        <Card title="Delete collection" description="The listings themselves are not affected." className="border-destructive/30">
          <ActionButton
            action={deleteCollection}
            values={{ id: collection.id }}
            variant="destructive"
            size="default"
            confirm={`Delete the collection "${collection.name}"?`}
          >
            Delete collection
          </ActionButton>
        </Card>
      </div>
    </>
  );
}
