import { prisma } from "@/lib/db/prisma";
import type { PickableListing } from "@/components/admin/collection-form";

/** Every listing, in any status, for the collection picker. */
export async function getPickableListings(): Promise<PickableListing[]> {
  const rows = await prisma.listing.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, status: true, directory: { select: { name: true } } },
  });
  return rows.map((row) => ({ id: row.id, name: row.name, status: row.status, directory: row.directory.name }));
}
