import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, Card } from "@/components/admin/ui";
import { DirectoryForm } from "@/components/admin/directory-form";

export const metadata: Metadata = { title: "New directory · Admin", robots: { index: false } };

export default async function NewDirectoryPage() {
  await requireAdmin();
  return (
    <>
      <AdminHeader
        title="New directory"
        description="It starts as a draft: nobody sees it until you publish it."
        back={{ href: "/admin/directories", label: "Directories" }}
      />
      <Card>
        <DirectoryForm />
      </Card>
    </>
  );
}
