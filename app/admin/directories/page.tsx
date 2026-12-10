import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUp, ExternalLink, Plus } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, EmptyRow, StatusBadge, Table } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/components/ui/dynamic-icon";
import { FormMessage } from "@/components/forms/form-fields";
import { moveDirectory, setDirectoryStatus } from "./actions";

export const metadata: Metadata = { title: "Directories · Admin", robots: { index: false } };

export default async function AdminDirectoriesPage({
  searchParams,
}: {
  searchParams: { deleted?: string };
}) {
  await requireAdmin();
  const directories = await prisma.directory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { listings: true, categories: true } },
    },
  });
  const published = await prisma.listing.groupBy({
    by: ["directoryId"],
    where: { status: "PUBLISHED" },
    _count: true,
  });
  const publishedCount = new Map(published.map((row) => [row.directoryId, row._count]));

  return (
    <>
      <AdminHeader
        title="Directories"
        description="Create directories, choose what's public, and set the order they appear in."
        actions={
          <Link href="/admin/directories/new">
            <Button className="gap-1.5">
              <Plus className="h-4 w-4" />
              New directory
            </Button>
          </Link>
        }
      />
      {searchParams.deleted && (
        <div className="mb-6">
          <FormMessage success="Directory deleted." />
        </div>
      )}

      <Table
        head={
          <tr>
            <th className="px-4 py-3 font-medium">Order</th>
            <th className="px-4 py-3 font-medium">Directory</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium text-right">Listings</th>
            <th className="px-4 py-3 font-medium text-right">Categories</th>
            <th className="px-4 py-3 font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        }
      >
        {directories.length === 0 && <EmptyRow colSpan={6}>No directories yet.</EmptyRow>}
        {directories.map((directory, index) => (
          <tr key={directory.id}>
            <td className="px-4 py-3">
              <div className="flex gap-1">
                <ActionButton
                  action={moveDirectory}
                  values={{ id: directory.id, direction: "up" }}
                  variant="ghost"
                  size="icon"
                  className={index === 0 ? "invisible" : ""}
                  title={`Move ${directory.name} up`}
                >
                  <ArrowUp className="h-4 w-4" />
                </ActionButton>
                <ActionButton
                  action={moveDirectory}
                  values={{ id: directory.id, direction: "down" }}
                  variant="ghost"
                  size="icon"
                  className={index === directories.length - 1 ? "invisible" : ""}
                  title={`Move ${directory.name} down`}
                >
                  <ArrowDown className="h-4 w-4" />
                </ActionButton>
              </div>
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${directory.color}15` }}
                >
                  <DynamicIcon name={directory.icon} className="h-4 w-4" style={{ color: directory.color }} />
                </div>
                <div className="min-w-0">
                  <Link href={`/admin/directories/${directory.id}`} className="font-medium hover:text-primary">
                    {directory.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">/{directory.slug}</p>
                </div>
              </div>
            </td>
            <td className="px-4 py-3">
              <StatusBadge status={directory.status} />
            </td>
            <td className="px-4 py-3 text-right tabular-nums">
              {publishedCount.get(directory.id) ?? 0}
              {directory._count.listings !== (publishedCount.get(directory.id) ?? 0) && (
                <span className="text-muted-foreground"> / {directory._count.listings}</span>
              )}
            </td>
            <td className="px-4 py-3 text-right tabular-nums">{directory._count.categories}</td>
            <td className="px-4 py-3">
              <div className="flex flex-wrap justify-end gap-2">
                {directory.status === "PUBLISHED" ? (
                  <>
                    <Link href={`/${directory.slug}`} target="_blank">
                      <Button variant="ghost" size="sm" className="gap-1.5">
                        View
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                    <ActionButton
                      action={setDirectoryStatus}
                      values={{ id: directory.id, status: "ARCHIVED" }}
                      confirm={`Shut down ${directory.name}? Its pages will return "not found" and it disappears from the site. Nothing is deleted; you can reopen it.`}
                    >
                      Shut down
                    </ActionButton>
                  </>
                ) : (
                  <ActionButton
                    action={setDirectoryStatus}
                    values={{ id: directory.id, status: "PUBLISHED" }}
                    variant="default"
                    confirm={`Publish ${directory.name}? It becomes visible to everyone.`}
                  >
                    {directory.status === "ARCHIVED" ? "Reopen" : "Publish"}
                  </ActionButton>
                )}
                <Link href={`/admin/directories/${directory.id}`}>
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </Link>
              </div>
            </td>
          </tr>
        ))}
      </Table>
      <p className="mt-3 text-xs text-muted-foreground">
        Listings column: published / total (when some are not public).
      </p>
    </>
  );
}
