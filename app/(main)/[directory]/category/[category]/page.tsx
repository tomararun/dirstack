import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getCategory, getListings } from "@/lib/db/queries";
import { ListingGrid } from "@/components/listings/listing-grid";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/ui/dynamic-icon";

interface Props {
  params: { directory: string; category: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory(params.directory, params.category);
  // notFound() here (before streaming starts) is what makes the response a real 404.
  if (!category) notFound();
  return {
    title: `${category.name} - ${category.directory.name}`,
    description: category.description,
    alternates: { canonical: `/${category.directory.slug}/category/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const category = await getCategory(params.directory, params.category);
  if (!category) notFound();

  const { directory } = category;
  const listings = await getListings({
    directorySlug: directory.slug,
    categorySlug: category.slug,
  });
  const noun = (listings.length === 1 ? directory.itemSingular : directory.itemPlural).toLowerCase();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
        <Link href={`/${directory.slug}`} className="hover:text-foreground transition-colors">
          {directory.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{category.name}</span>
      </nav>

      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${category.color}15` }}
          >
            <DynamicIcon name={category.icon} className="h-5 w-5" style={{ color: category.color }} />
          </div>
          <h1 className="text-3xl font-bold">{category.name}</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl">{category.description}</p>
        <Badge variant="secondary" className="mt-3">
          {listings.length} {noun}
        </Badge>
      </div>

      {listings.length > 0 ? (
        <ListingGrid listings={listings} />
      ) : (
        <div className="text-center py-20 border border-dashed border-border rounded-2xl">
          <p className="text-muted-foreground">
            No {directory.itemPlural.toLowerCase()} in this category yet.
          </p>
        </div>
      )}
    </div>
  );
}
