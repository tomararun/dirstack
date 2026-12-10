import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Plus, Upload } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, StatusBadge } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/components/ui/dynamic-icon";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminPage() {
  // Checked here as well as in the layout: layouts are not re-run on every
  // navigation, pages are.
  await requireAdmin();

  const [users, listings, published, waiting, posts, directories] = await Promise.all([
    prisma.user.count(),
    prisma.listing.count(),
    prisma.listing.count({ where: { status: "PUBLISHED" } }),
    prisma.listing.count({ where: { status: "PENDING" } }),
    prisma.blogPost.count(),
    prisma.directory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { listings: { where: { status: "PUBLISHED" } } } } },
    }),
  ]);

  const stats = [
    { label: "Published listings", value: published, href: "/admin/listings?status=PUBLISHED" },
    { label: "Waiting for review", value: waiting, href: "/admin/listings?status=PENDING" },
    { label: "All listings", value: listings, href: "/admin/listings" },
    { label: "Users", value: users, href: "/admin/users" },
    { label: "Blog posts", value: posts, href: "/admin/blog" },
  ];

  return (
    <>
      <AdminHeader
        title="Overview"
        actions={
          <>
            <Link href="/admin/listings/import">
              <Button variant="outline" className="gap-1.5">
                <Upload className="h-4 w-4" />
                Import CSV
              </Button>
            </Link>
            <Link href="/admin/listings/new">
              <Button className="gap-1.5">
                <Plus className="h-4 w-4" />
                New listing
              </Button>
            </Link>
          </>
        }
      />

      <div className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
          >
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-xl font-bold">Directories</h2>
        <Link href="/admin/directories" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          Manage
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {directories.map((directory) => (
          <Link
            key={directory.id}
            href={`/admin/directories/${directory.id}`}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
          >
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${directory.color}15` }}
            >
              <DynamicIcon name={directory.icon} className="h-5 w-5" style={{ color: directory.color }} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{directory.name}</p>
              <p className="text-xs text-muted-foreground">{directory._count.listings} published</p>
            </div>
            <StatusBadge status={directory.status} />
          </Link>
        ))}
      </div>
    </>
  );
}
