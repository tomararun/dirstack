import type { Metadata } from "next";
import { getCollections } from "@/lib/db/queries";
import { CollectionCard } from "@/components/cards/collection-card";

export const metadata: Metadata = {
  title: "Collections",
  description: "Curated lists of listings for specific needs and use cases.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Collections</h1>
        <p className="text-muted-foreground">
          Curated lists for specific needs and use cases
        </p>
      </div>

      {collections.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {collections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-20">No collections yet.</p>
      )}
    </div>
  );
}
