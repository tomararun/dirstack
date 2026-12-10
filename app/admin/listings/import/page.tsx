import type { Metadata } from "next";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, Card } from "@/components/admin/ui";
import { ImportForm } from "@/components/admin/import-form";
import { CSV_COLUMNS } from "@/lib/admin/csv";

export const metadata: Metadata = { title: "Import listings · Admin", robots: { index: false } };

export default async function ImportPage() {
  await requireAdmin();
  const directories = await prisma.directory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { slug: true, name: true },
  });

  return (
    <>
      <AdminHeader
        title="Import listings"
        description="Add many listings at once from a spreadsheet saved as CSV."
        back={{ href: "/admin/listings", label: "Listings" }}
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_22rem]">
        <Card>
          <ImportForm directories={directories} />
        </Card>
        <Card
          title="Columns"
          description="Download the template for the right columns. Each directory's custom fields are extra columns named by their key. Rows whose URL name already exists are skipped, never overwritten."
        >
          <dl className="space-y-3 text-sm">
            {CSV_COLUMNS.map((column) => (
              <div key={column.key}>
                <dt className="font-mono text-xs font-semibold">
                  {column.key}
                  {column.required && <span className="ml-1 font-sans font-normal text-destructive">required</span>}
                </dt>
                <dd className="text-muted-foreground">{column.help}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </>
  );
}
