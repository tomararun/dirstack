import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Search, Star } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, Pagination, pageNumber } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteReview } from "@/lib/reviews/actions";
import { PAGE_SIZE } from "@/lib/admin/constants";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Reviews · Admin", robots: { index: false } };

export default async function AdminReviewsPage({ searchParams }: { searchParams: { q?: string; page?: string } }) {
  await requireAdmin();
  const q = (searchParams.q ?? "").trim().slice(0, 100);
  const page = pageNumber(searchParams.page);
  const where: Prisma.ReviewWhereInput = q
    ? {
        OR: [
          { listing: { name: { contains: q, mode: "insensitive" } } },
          { user: { email: { contains: q, mode: "insensitive" } } },
          { title: { contains: q, mode: "insensitive" } },
          { content: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};

  const [total, reviews] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        user: { select: { name: true, email: true } },
        listing: { select: { id: true, name: true, slug: true, directory: { select: { slug: true, name: true } } } },
      },
    }),
  ]);

  return (
    <>
      <AdminHeader
        title="Reviews"
        description={`${total} ${total === 1 ? "review" : "reviews"}, newest first. Deleting one updates the listing's rating.`}
      />
      <form className="mb-5 flex gap-2" role="search">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={q} placeholder="Search by listing, email or text" aria-label="Search reviews" className="pl-9" />
        </div>
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      {reviews.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border py-12 text-center text-muted-foreground">
          No reviews{q ? " match" : " yet"}.
        </p>
      ) : (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm">
                    <Link
                      href={`/${review.listing.directory.slug}/${review.listing.slug}?tab=reviews`}
                      target="_blank"
                      className="font-medium hover:text-primary"
                    >
                      {review.listing.name}
                    </Link>
                    <span className="text-muted-foreground"> · {review.listing.directory.name}</span>
                  </p>
                  <div className="mt-1 flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        aria-hidden
                        className={n <= review.rating ? "h-3.5 w-3.5 fill-amber-400 text-amber-400" : "h-3.5 w-3.5 text-muted"}
                      />
                    ))}
                    <span className="ml-2 font-medium text-sm">{review.title}</span>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{review.content}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {review.user.name || "No name"} ({review.user.email}) · {formatDate(review.createdAt.toISOString())}
                  </p>
                </div>
                <ActionButton
                  action={deleteReview}
                  values={{ id: review.id }}
                  variant="ghost"
                  confirm={`Delete this review of ${review.listing.name}?`}
                >
                  Delete
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} pageCount={Math.max(1, Math.ceil(total / PAGE_SIZE))} basePath="/admin/reviews" params={{ q: q || undefined }} />
    </>
  );
}
