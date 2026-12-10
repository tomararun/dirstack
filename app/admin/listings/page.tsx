import type { Metadata } from "next";
import Link from "next/link";
import type { ListingStatus, Prisma } from "@prisma/client";
import { ExternalLink, Plus, Search, Sparkles, TrendingUp, Upload } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, EmptyRow, Pagination, StatusBadge, Table, pageNumber } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { FormMessage } from "@/components/forms/form-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LISTING_STATUSES, PAGE_SIZE } from "@/lib/admin/constants";
import { formatDate } from "@/lib/utils";
import { setListingStatus } from "./actions";

export const metadata: Metadata = { title: "Listings · Admin", robots: { index: false } };

interface Props {
  searchParams: { q?: string; directory?: string; status?: string; page?: string; deleted?: string };
}

const selectClass = "h-10 rounded-lg border border-input bg-background px-3 text-sm";

export default async function AdminListingsPage({ searchParams }: Props) {
  await requireAdmin();
  const q = (searchParams.q ?? "").trim().slice(0, 100);
  const status = LISTING_STATUSES.includes(searchParams.status as ListingStatus)
    ? (searchParams.status as ListingStatus)
    : undefined;
  const page = pageNumber(searchParams.page);

  const where: Prisma.ListingWhereInput = {
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { slug: { contains: q.toLowerCase() } }] } : {}),
    ...(searchParams.directory ? { directory: { slug: searchParams.directory } } : {}),
    ...(status ? { status } : {}),
  };

  const [directories, total, listings] = await Promise.all([
    prisma.directory.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { slug: true, name: true } }),
    prisma.listing.count({ where }),
    prisma.listing.findMany({
      where,
      include: { directory: { select: { name: true, slug: true, status: true } } },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const newHref = searchParams.directory
    ? `/admin/listings/new?directory=${searchParams.directory}`
    : "/admin/listings/new";

  return (
    <>
      <AdminHeader
        title="Listings"
        description={`${total} ${total === 1 ? "listing" : "listings"}${status || q || searchParams.directory ? " match" : " in total"}`}
        actions={
          <>
            <Link href="/admin/listings/import">
              <Button variant="outline" className="gap-1.5">
                <Upload className="h-4 w-4" />
                Import CSV
              </Button>
            </Link>
            <Link href={newHref}>
              <Button className="gap-1.5">
                <Plus className="h-4 w-4" />
                New listing
              </Button>
            </Link>
          </>
        }
      />
      {searchParams.deleted && (
        <div className="mb-6">
          <FormMessage success="Listing deleted." />
        </div>
      )}

      <form className="mb-5 flex flex-col gap-2 sm:flex-row" role="search">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={q} placeholder="Search by name" aria-label="Search listings" className="pl-9" />
        </div>
        <select name="directory" defaultValue={searchParams.directory ?? ""} aria-label="Directory" className={selectClass}>
          <option value="">All directories</option>
          {directories.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status ?? ""} aria-label="Status" className={selectClass}>
          <option value="">Any status</option>
          {LISTING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0) + s.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
      </form>

      <Table
        head={
          <tr>
            <th className="px-4 py-3 font-medium">Listing</th>
            <th className="px-4 py-3 font-medium">Directory</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Updated</th>
            <th className="px-4 py-3 font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        }
      >
        {listings.length === 0 && <EmptyRow colSpan={5}>No listings match.</EmptyRow>}
        {listings.map((listing) => (
          <tr key={listing.id}>
            <td className="px-4 py-3">
              <Link href={`/admin/listings/${listing.id}`} className="font-medium hover:text-primary">
                {listing.name}
              </Link>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                <span>/{listing.slug}</span>
                {listing.isFeatured && (
                  <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                    <Sparkles className="h-3 w-3" />
                    Featured
                  </span>
                )}
                {listing.isTrending && (
                  <span className="inline-flex items-center gap-0.5 text-rose-600 dark:text-rose-400">
                    <TrendingUp className="h-3 w-3" />
                    Trending
                  </span>
                )}
              </div>
            </td>
            <td className="px-4 py-3 whitespace-nowrap">{listing.directory.name}</td>
            <td className="px-4 py-3">
              <StatusBadge status={listing.status} />
            </td>
            <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
              {formatDate(listing.updatedAt.toISOString())}
            </td>
            <td className="px-4 py-3">
              <div className="flex justify-end gap-2">
                {listing.status === "PUBLISHED" && listing.directory.status === "PUBLISHED" && (
                  <Link href={`/${listing.directory.slug}/${listing.slug}`} target="_blank" aria-label={`View ${listing.name}`}>
                    <Button variant="ghost" size="sm">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                )}
                {listing.status === "PUBLISHED" ? (
                  <ActionButton action={setListingStatus} values={{ id: listing.id, status: "ARCHIVED" }}>
                    Hide
                  </ActionButton>
                ) : (
                  <ActionButton action={setListingStatus} values={{ id: listing.id, status: "PUBLISHED" }} variant="default">
                    Publish
                  </ActionButton>
                )}
                <Link href={`/admin/listings/${listing.id}`}>
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </Link>
              </div>
            </td>
          </tr>
        ))}
      </Table>
      <Pagination
        page={page}
        pageCount={pageCount}
        basePath="/admin/listings"
        params={{ q: q || undefined, directory: searchParams.directory, status }}
      />
    </>
  );
}
