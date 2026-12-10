import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { CSV_COLUMNS, csvColumnsFor, toCsv } from "@/lib/admin/csv";
import type { DirectoryField } from "@/types";

export const dynamic = "force-dynamic";

// GET /admin/listings/import/template?directory=ai-tools
// A CSV with the right columns for that directory and one example row.
export async function GET(request: Request) {
  const user = await getSessionUser();
  if (user?.role !== "ADMIN") return new Response("Forbidden", { status: 403 });

  const slug = new URL(request.url).searchParams.get("directory") ?? "";
  const directory = await prisma.directory.findUnique({ where: { slug } });
  if (!directory) return new Response("Unknown directory", { status: 404 });

  const fields = Array.isArray(directory.fields) ? (directory.fields as unknown as DirectoryField[]) : [];
  const example = [
    ...CSV_COLUMNS.map((c) => (c.key === "pricing" && !directory.showPricing ? "" : c.example)),
    ...fields.map((f) => (f.type === "select" ? f.options?.[0] ?? "" : "")),
  ];

  return new Response(toCsv([csvColumnsFor(fields), example]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${directory.slug}-template.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
