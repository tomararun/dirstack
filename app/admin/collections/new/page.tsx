import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, Card } from "@/components/admin/ui";
import { CollectionForm } from "@/components/admin/collection-form";
import { getPickableListings } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "New collection · Admin", robots: { index: false } };

export default async function NewCollectionPage() {
  await requireAdmin();
  const listings = await getPickableListings();
  return (
    <>
      <AdminHeader title="New collection" back={{ href: "/admin/collections", label: "Collections" }} />
      <Card>
        <CollectionForm listings={listings} />
      </Card>
    </>
  );
}
