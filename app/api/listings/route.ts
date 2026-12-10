import { NextResponse } from "next/server";
import { getListings, type ListingSort } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

const SORTS: ListingSort[] = ["popular", "newest", "rating"];
const MAX_LIMIT = 100;

// GET /api/listings?directory=ai-tools&category=seo-tools&search=...&sort=newest&limit=20
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sortParam = searchParams.get("sort") as ListingSort | null;
  const limitParam = Number(searchParams.get("limit"));

  const listings = await getListings({
    directorySlug: searchParams.get("directory") || undefined,
    categorySlug: searchParams.get("category") || undefined,
    search: searchParams.get("search")?.slice(0, 100) || undefined,
    sort: sortParam && SORTS.includes(sortParam) ? sortParam : "popular",
    limit:
      Number.isInteger(limitParam) && limitParam > 0
        ? Math.min(limitParam, MAX_LIMIT)
        : MAX_LIMIT,
  });

  return NextResponse.json(listings);
}
