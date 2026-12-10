import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false },
};

const STATUS_STYLES = {
  PUBLISHED: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  DRAFT: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  ARCHIVED: "bg-muted text-muted-foreground",
} as const;

export default async function AdminPage() {
  // Checked here as well as in the layout: layouts are not re-run on every
  // navigation, pages are.
  await requireAdmin();

  const [users, pending, directories] = await Promise.all([
    prisma.user.count(),
    prisma.listing.count({ where: { status: "PENDING" } }),
    prisma.directory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { listings: true } } },
    }),
  ]);

  const stats = [
    { label: "Users", value: users },
    { label: "Submissions waiting", value: pending },
    { label: "Directories", value: directories.length },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-2">Admin</h1>
      <p className="text-muted-foreground mb-8">
        Overview. Tools for managing directories, listings and submissions are being built.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {stats.map((stat) => (
          <div key={stat.label} className="p-5 rounded-2xl border border-border bg-card">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="text-3xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-bold mb-4">Directories</h2>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Listings</th>
            </tr>
          </thead>
          <tbody>
            {directories.map((directory) => (
              <tr key={directory.id} className="border-t border-border">
                <td className="px-4 py-3">
                  {directory.status === "PUBLISHED" ? (
                    <Link href={`/${directory.slug}`} className="font-medium hover:text-primary">
                      {directory.name}
                    </Link>
                  ) : (
                    <span className="font-medium">{directory.name}</span>
                  )}
                  <span className="ml-2 text-muted-foreground">/{directory.slug}</span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "text-xs px-2.5 py-1 rounded-full font-medium",
                      STATUS_STYLES[directory.status]
                    )}
                  >
                    {directory.status.toLowerCase()}
                  </span>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{directory._count.listings}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
