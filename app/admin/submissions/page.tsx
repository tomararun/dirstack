import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Inbox } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, StatusBadge } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { RejectForm } from "@/components/admin/reject-form";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { approveSubmission } from "./actions";

export const metadata: Metadata = { title: "Submissions · Admin", robots: { index: false } };

export default async function AdminSubmissionsPage() {
  await requireAdmin();
  const [pending, recent] = await Promise.all([
    prisma.listing.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: {
        directory: { select: { name: true, status: true } },
        primaryCategory: { select: { name: true } },
        submittedBy: { select: { name: true, email: true } },
      },
    }),
    prisma.listing.findMany({
      where: { submittedById: { not: null }, status: { in: ["PUBLISHED", "REJECTED"] } },
      orderBy: { updatedAt: "desc" },
      take: 10,
      include: { directory: { select: { name: true } } },
    }),
  ]);

  return (
    <>
      <AdminHeader
        title="Submissions"
        description={
          pending.length === 0
            ? "Nothing is waiting for review."
            : `${pending.length} waiting for review, oldest first. Approving publishes it and emails the submitter.`
        }
      />

      {pending.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center">
          <Inbox className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="text-muted-foreground">All caught up.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {pending.map((listing) => {
            const details = [
              listing.directory.name,
              listing.primaryCategory?.name,
              listing.pricing ? listing.pricing.toLowerCase() : null,
            ].filter(Boolean);
            return (
              <li key={listing.id} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-semibold">{listing.name}</h2>
                    <p className="text-sm text-muted-foreground">{details.join(" · ")}</p>
                    <a
                      href={listing.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="mt-1 inline-flex items-center gap-1 text-sm text-primary hover:underline break-all"
                    >
                      {listing.websiteUrl}
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                    <p className="mt-3 text-sm">{listing.description}</p>
                    {listing.longDescription && (
                      <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground line-clamp-6">
                        {listing.longDescription}
                      </p>
                    )}
                    <p className="mt-3 text-xs text-muted-foreground">
                      Submitted {formatDate(listing.createdAt.toISOString())} by{" "}
                      {listing.submittedBy
                        ? `${listing.submittedBy.name || "a user"} (${listing.submittedBy.email})`
                        : listing.contactEmail ?? "a deleted account"}
                      {listing.directory.status !== "PUBLISHED" && " · its directory is not published"}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-start gap-2 lg:w-72 lg:justify-end">
                    <ActionButton action={approveSubmission} values={{ id: listing.id }} variant="default">
                      Approve
                    </ActionButton>
                    <Link href={`/admin/listings/${listing.id}`}>
                      <Button variant="outline" size="sm">
                        Edit first
                      </Button>
                    </Link>
                    <RejectForm id={listing.id} name={listing.name} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {recent.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-3 text-lg font-semibold">Recently reviewed</h2>
          <ul className="divide-y divide-border rounded-2xl border border-border">
            {recent.map((listing) => (
              <li key={listing.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <Link href={`/admin/listings/${listing.id}`} className="min-w-0 truncate font-medium hover:text-primary">
                  {listing.name}
                  <span className="ml-2 font-normal text-muted-foreground">{listing.directory.name}</span>
                </Link>
                <StatusBadge status={listing.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
