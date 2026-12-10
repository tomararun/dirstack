import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, Card, StatusBadge } from "@/components/admin/ui";
import { ListingForm } from "@/components/admin/listing-form";
import { DynamicIcon } from "@/components/ui/dynamic-icon";
import { loadDirectoryContext } from "@/lib/admin/listing-input";

export const metadata: Metadata = { title: "New listing · Admin", robots: { index: false } };

export default async function NewListingPage({ searchParams }: { searchParams: { directory?: string } }) {
  await requireAdmin();
  const ctx = searchParams.directory
    ? await loadDirectoryContext(prisma, { slug: searchParams.directory })
    : null;

  if (!ctx) {
    const directories = await prisma.directory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return (
      <>
        <AdminHeader
          title="New listing"
          description="Which directory does it belong in?"
          back={{ href: "/admin/listings", label: "Listings" }}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {directories.map((d) => (
            <Link
              key={d.id}
              href={`/admin/listings/new?directory=${d.slug}`}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/40"
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${d.color}15` }}
              >
                <DynamicIcon name={d.icon} className="h-5 w-5" style={{ color: d.color }} />
              </div>
              <div className="min-w-0">
                <p className="font-medium">{d.name}</p>
                <StatusBadge status={d.status} />
              </div>
            </Link>
          ))}
        </div>
      </>
    );
  }

  const directory = await prisma.directory.findUniqueOrThrow({ where: { id: ctx.id } });
  return (
    <>
      <AdminHeader
        title={`New ${directory.itemSingular.toLowerCase()}`}
        description={`In ${directory.name}`}
        back={{ href: `/admin/listings?directory=${directory.slug}`, label: "Listings" }}
      />
      <Card>
        <ListingForm
          directory={{
            id: ctx.id,
            name: directory.name,
            slug: ctx.slug,
            showPricing: ctx.showPricing,
            fields: ctx.fields,
            categories: ctx.categories,
          }}
        />
      </Card>
    </>
  );
}
