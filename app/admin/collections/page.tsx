import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, EmptyRow, StatusBadge, Table } from "@/components/admin/ui";
import { FormMessage } from "@/components/forms/form-fields";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Collections · Admin", robots: { index: false } };

export default async function AdminCollectionsPage({ searchParams }: { searchParams: { deleted?: string } }) {
  await requireAdmin();
  const collections = await prisma.collection.findMany({
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { listings: true } } },
  });

  return (
    <>
      <AdminHeader
        title="Collections"
        description="Hand-picked sets of listings from any directory."
        actions={
          <Link href="/admin/collections/new">
            <Button className="gap-1.5">
              <Plus className="h-4 w-4" />
              New collection
            </Button>
          </Link>
        }
      />
      {searchParams.deleted && (
        <div className="mb-6">
          <FormMessage success="Collection deleted." />
        </div>
      )}
      <Table
        head={
          <tr>
            <th className="px-4 py-3 font-medium">Collection</th>
            <th className="px-4 py-3 font-medium">Shown as</th>
            <th className="px-4 py-3 font-medium text-right">Listings</th>
            <th className="px-4 py-3 font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        }
      >
        {collections.length === 0 && <EmptyRow colSpan={4}>No collections yet.</EmptyRow>}
        {collections.map((collection) => (
          <tr key={collection.id}>
            <td className="px-4 py-3">
              <Link href={`/admin/collections/${collection.id}`} className="font-medium hover:text-primary">
                {collection.name}
              </Link>
              <p className="text-xs text-muted-foreground">/collections/{collection.slug}</p>
            </td>
            <td className="px-4 py-3">
              <div className="flex gap-1.5">
                {collection.isFeatured && <StatusBadge status="published" label="featured" />}
                {collection.isPopular && <StatusBadge status="admin" label="popular" />}
              </div>
            </td>
            <td className="px-4 py-3 text-right tabular-nums">{collection._count.listings}</td>
            <td className="px-4 py-3">
              <div className="flex justify-end gap-2">
                <Link href={`/collections/${collection.slug}`} target="_blank" aria-label={`View ${collection.name}`}>
                  <Button variant="ghost" size="sm">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </Link>
                <Link href={`/admin/collections/${collection.id}`}>
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </Link>
              </div>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
