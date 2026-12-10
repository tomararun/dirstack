import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getDirectoryBySlug, getListings } from "@/lib/db/queries";
import { ListingBrowser } from "@/components/listings/listing-browser";

interface Props {
  params: { directory: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const directory = await getDirectoryBySlug(params.directory);
  // notFound() here (before streaming starts) is what makes the response a real 404.
  if (!directory) notFound();
  return {
    title: directory.name,
    description: directory.description || directory.tagline,
    alternates: { canonical: `/${directory.slug}` },
  };
}

export default async function DirectoryPage({ params }: Props) {
  // Draft and shut-down directories resolve to null here, so they 404.
  const directory = await getDirectoryBySlug(params.directory);
  if (!directory) notFound();

  const [listings, categories] = await Promise.all([
    getListings({ directorySlug: directory.slug }),
    getCategories(directory.slug),
  ]);

  return <ListingBrowser directory={directory} listings={listings} categories={categories} />;
}
