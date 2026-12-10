import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCollectionBySlug } from "@/lib/db/queries";
import { ListingGrid } from "@/components/listings/listing-grid";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = await getCollectionBySlug(params.slug);
  // notFound() here (before streaming starts) is what makes the response a real 404.
  if (!collection) notFound();
  return {
    title: collection.name,
    description: collection.description,
    alternates: { canonical: `/collections/${collection.slug}` },
  };
}

export default async function CollectionDetailPage({ params }: Props) {
  const collection = await getCollectionBySlug(params.slug);
  if (!collection) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">{collection.name}</h1>
        <p className="text-muted-foreground max-w-2xl">{collection.description}</p>
      </div>

      {collection.tools.length > 0 ? (
        <ListingGrid listings={collection.tools} showDirectory />
      ) : (
        <p className="text-center text-muted-foreground py-20">
          Nothing in this collection yet.
        </p>
      )}
    </div>
  );
}
