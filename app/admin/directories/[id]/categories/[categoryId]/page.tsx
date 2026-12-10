import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, Card } from "@/components/admin/ui";
import { CategoryForm } from "@/components/admin/category-form";

export const metadata: Metadata = { title: "Edit category · Admin", robots: { index: false } };

export default async function EditCategoryPage({
  params,
}: {
  params: { id: string; categoryId: string };
}) {
  await requireAdmin();
  const category = await prisma.category.findFirst({
    where: { id: params.categoryId, directoryId: params.id },
    include: { directory: true },
  });
  if (!category) notFound();

  return (
    <>
      <AdminHeader
        title={category.name}
        description={`Category in ${category.directory.name}`}
        back={{ href: `/admin/directories/${category.directory.id}#categories`, label: category.directory.name }}
      />
      <Card>
        <CategoryForm
          directoryId={category.directory.id}
          directorySlug={category.directory.slug}
          initial={{
            id: category.id,
            name: category.name,
            slug: category.slug,
            description: category.description,
            icon: category.icon,
            color: category.color,
          }}
        />
      </Card>
    </>
  );
}
