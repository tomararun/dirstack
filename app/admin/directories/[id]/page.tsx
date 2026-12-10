import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp, ExternalLink, Plus } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, Card, EmptyRow, StatusBadge, Table } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { DirectoryForm } from "@/components/admin/directory-form";
import { FormMessage } from "@/components/forms/form-fields";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/components/ui/dynamic-icon";
import type { DirectoryField } from "@/types";
import { deleteCategory, deleteDirectory, moveCategory, setDirectoryStatus } from "../actions";

export const metadata: Metadata = { title: "Edit directory · Admin", robots: { index: false } };

interface Props {
  params: { id: string };
  searchParams: { saved?: string };
}

export default async function EditDirectoryPage({ params, searchParams }: Props) {
  await requireAdmin();
  const directory = await prisma.directory.findUnique({
    where: { id: params.id },
    include: {
      categories: {
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: { _count: { select: { listings: true } } },
      },
      _count: { select: { listings: true } },
    },
  });
  if (!directory) notFound();

  const fields = Array.isArray(directory.fields) ? (directory.fields as unknown as DirectoryField[]) : [];

  return (
    <>
      <AdminHeader
        title={directory.name}
        description={
          <span className="inline-flex items-center gap-2">
            <StatusBadge status={directory.status} />
            <span>/{directory.slug}</span>
            <span>· {directory._count.listings} listings</span>
          </span>
        }
        back={{ href: "/admin/directories", label: "Directories" }}
        actions={
          <>
            <Link href={`/admin/listings?directory=${directory.slug}`}>
              <Button variant="outline">Listings</Button>
            </Link>
            {directory.status === "PUBLISHED" && (
              <Link href={`/${directory.slug}`} target="_blank">
                <Button variant="outline" className="gap-1.5">
                  View
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </>
        }
      />

      <div className="space-y-6">
        {searchParams.saved === "category" && <FormMessage success="Category added." />}

        <Card
          title="Visibility"
          description={
            directory.status === "PUBLISHED"
              ? "Live: everyone can see this directory."
              : directory.status === "DRAFT"
                ? "Draft: only admins can see it here. Publish it when it's ready."
                : "Shut down: its pages return 'not found' and it is hidden everywhere. Its data is kept."
          }
        >
          <div className="flex flex-wrap gap-2">
            {directory.status !== "PUBLISHED" && (
              <ActionButton
                action={setDirectoryStatus}
                values={{ id: directory.id, status: "PUBLISHED" }}
                variant="default"
                size="default"
                confirm={`Publish ${directory.name}? It becomes visible to everyone.`}
              >
                {directory.status === "ARCHIVED" ? "Reopen" : "Publish"}
              </ActionButton>
            )}
            {directory.status === "PUBLISHED" && (
              <ActionButton
                action={setDirectoryStatus}
                values={{ id: directory.id, status: "ARCHIVED" }}
                size="default"
                confirm={`Shut down ${directory.name}? Its pages will return "not found". Nothing is deleted.`}
              >
                Shut down
              </ActionButton>
            )}
            {directory.status !== "DRAFT" && (
              <ActionButton
                action={setDirectoryStatus}
                values={{ id: directory.id, status: "DRAFT" }}
                size="default"
                variant="ghost"
                confirm={`Move ${directory.name} back to draft? It will be hidden from the site.`}
              >
                Back to draft
              </ActionButton>
            )}
          </div>
        </Card>

        <Card title="Details">
          <DirectoryForm
            saved={searchParams.saved === "created" ? "Directory created as a draft." : undefined}
            initial={{
              id: directory.id,
              name: directory.name,
              slug: directory.slug,
              tagline: directory.tagline,
              description: directory.description,
              icon: directory.icon,
              color: directory.color,
              itemSingular: directory.itemSingular,
              itemPlural: directory.itemPlural,
              showPricing: directory.showPricing,
              schemaType: directory.schemaType,
              fields,
            }}
          />
        </Card>

        <section id="categories" className="scroll-mt-24">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-bold">Categories</h2>
              <p className="text-sm text-muted-foreground">Shown as filters and category pages.</p>
            </div>
            <Link href={`/admin/directories/${directory.id}/categories/new`}>
              <Button variant="outline" className="gap-1.5">
                <Plus className="h-4 w-4" />
                Add category
              </Button>
            </Link>
          </div>
          <Table
            head={
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium text-right">Listings</th>
                <th className="px-4 py-3 font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            }
          >
            {directory.categories.length === 0 && <EmptyRow colSpan={4}>No categories yet.</EmptyRow>}
            {directory.categories.map((category, index) => (
              <tr key={category.id}>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <ActionButton
                      action={moveCategory}
                      values={{ id: category.id, direction: "up" }}
                      variant="ghost"
                      size="icon"
                      className={index === 0 ? "invisible" : ""}
                      title={`Move ${category.name} up`}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </ActionButton>
                    <ActionButton
                      action={moveCategory}
                      values={{ id: category.id, direction: "down" }}
                      variant="ghost"
                      size="icon"
                      className={index === directory.categories.length - 1 ? "invisible" : ""}
                      title={`Move ${category.name} down`}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </ActionButton>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <DynamicIcon name={category.icon} className="h-4 w-4 shrink-0" style={{ color: category.color }} />
                    <div className="min-w-0">
                      <p className="font-medium">{category.name}</p>
                      <p className="text-xs text-muted-foreground">/{category.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{category._count.listings}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Link href={`/admin/directories/${directory.id}/categories/${category.id}`}>
                      <Button variant="outline" size="sm">
                        Edit
                      </Button>
                    </Link>
                    <ActionButton
                      action={deleteCategory}
                      values={{ id: category.id }}
                      variant="ghost"
                      confirm={`Delete the category "${category.name}"?${
                        category._count.listings
                          ? ` Its ${category._count.listings} listing(s) stay, but lose this category.`
                          : ""
                      }`}
                    >
                      Delete
                    </ActionButton>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        </section>

        <Card
          title="Delete directory"
          description={
            directory._count.listings > 0
              ? "Only empty directories can be deleted. To take this one off the site, shut it down instead."
              : "Permanently removes this directory and its categories."
          }
          className="border-destructive/30"
        >
          <ActionButton
            action={deleteDirectory}
            values={{ id: directory.id }}
            variant="destructive"
            size="default"
            confirm={`Permanently delete ${directory.name}? This cannot be undone.`}
          >
            Delete directory
          </ActionButton>
        </Card>
      </div>
    </>
  );
}
