import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, Card } from "@/components/admin/ui";
import { CategoryForm } from "@/components/admin/category-form";

export const metadata: Metadata = { title: "New category · Admin", robots: { index: false } };

export default async function NewCategoryPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const directory = await prisma.directory.findUnique({ where: { id: params.id } });
  if (!directory) notFound();

  return (
    <>
      <AdminHeader
        title="New category"
        description={`In ${directory.name}`}
        back={{ href: `/admin/directories/${directory.id}#categories`, label: directory.name }}
      />
      <Card>
        <CategoryForm directoryId={directory.id} directorySlug={directory.slug} />
      </Card>
    </>
  );
}
