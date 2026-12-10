import type { Metadata } from "next";
import { Search } from "lucide-react";
import { getListings, type ListingFilter } from "@/lib/db/queries";
import { ListingGrid } from "@/components/listings/listing-grid";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false },
};

interface Props {
  searchParams: { q?: string; filter?: string };
}

const FILTERS: Record<string, { title: string; subtitle: string; filter: ListingFilter }> = {
  featured: {
    title: "Featured",
    subtitle: "Hand-picked across every directory",
    filter: { featured: true },
  },
  trending: {
    title: "Trending now",
    subtitle: "What people are looking at this week",
    filter: { trending: true },
  },
  new: {
    title: "Recently listed",
    subtitle: "The latest additions across every directory",
    filter: { sort: "newest" },
  },
};

export default async function SearchPage({ searchParams }: Props) {
  const q = (searchParams.q ?? "").trim().slice(0, 100);
  const preset = searchParams.filter ? FILTERS[searchParams.filter] : undefined;
  const hasQuery = q.length > 0 || Boolean(preset);

  const listings = hasQuery
    ? await getListings({ ...preset?.filter, search: q || undefined, limit: 60 })
    : [];

  const title = q ? `Results for "${q}"` : preset?.title ?? "Search";
  const subtitle = q
    ? `${listings.length} ${listings.length === 1 ? "match" : "matches"} across all directories`
    : preset?.subtitle ?? "Search every directory at once";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{title}</h1>
        <p className="text-muted-foreground">{subtitle}</p>
      </div>

      <form action="/search" className="flex gap-3 max-w-xl mb-10" role="search">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search all directories..."
            aria-label="Search all directories"
            className="pl-10"
          />
        </div>
        <Button type="submit">Search</Button>
      </form>

      {listings.length > 0 ? (
        <ListingGrid listings={listings} showDirectory />
      ) : hasQuery ? (
        <div className="text-center py-20">
          <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-lg font-semibold mb-2">Nothing found</h2>
          <p className="text-muted-foreground">Try a different or shorter search term.</p>
        </div>
      ) : null}
    </div>
  );
}
