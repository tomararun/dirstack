import type { Metadata } from "next";
import type { SubscriberStatus } from "@prisma/client";
import { Download } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, EmptyRow, Pagination, StatusBadge, Table, pageNumber } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { PAGE_SIZE } from "@/lib/admin/constants";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Newsletter · Admin", robots: { index: false } };

const STATUS_LABEL: Record<SubscriberStatus, string> = {
  CONFIRMED: "confirmed",
  PENDING: "not confirmed",
  UNSUBSCRIBED: "unsubscribed",
};
const STATUS_STYLE: Record<SubscriberStatus, string> = {
  CONFIRMED: "published",
  PENDING: "pending",
  UNSUBSCRIBED: "archived",
};

export default async function AdminNewsletterPage({ searchParams }: { searchParams: { page?: string } }) {
  await requireAdmin();
  const page = pageNumber(searchParams.page);
  const [counts, total, subscribers] = await Promise.all([
    prisma.newsletterSubscriber.groupBy({ by: ["status"], _count: true }),
    prisma.newsletterSubscriber.count(),
    prisma.newsletterSubscriber.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  const count = (status: SubscriberStatus) => counts.find((c) => c.status === status)?._count ?? 0;

  return (
    <>
      <AdminHeader
        title="Newsletter"
        description="Sign-ups from the homepage. Only confirmed addresses should be emailed."
        actions={
          <a href="/admin/newsletter/export" download>
            <Button variant="outline" className="gap-1.5">
              <Download className="h-4 w-4" />
              Export confirmed (CSV)
            </Button>
          </a>
        }
      />
      <div className="mb-8 grid grid-cols-3 gap-3">
        {(["CONFIRMED", "PENDING", "UNSUBSCRIBED"] as SubscriberStatus[]).map((status) => (
          <div key={status} className="rounded-2xl border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground capitalize">{STATUS_LABEL[status]}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{count(status)}</p>
          </div>
        ))}
      </div>
      <Table
        head={
          <tr>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Signed up</th>
          </tr>
        }
      >
        {subscribers.length === 0 && <EmptyRow colSpan={3}>No sign-ups yet.</EmptyRow>}
        {subscribers.map((s) => (
          <tr key={s.id}>
            <td className="px-4 py-3">{s.email}</td>
            <td className="px-4 py-3">
              <StatusBadge status={STATUS_STYLE[s.status]} label={STATUS_LABEL[s.status]} />
            </td>
            <td className="px-4 py-3 text-muted-foreground">{formatDate(s.createdAt.toISOString())}</td>
          </tr>
        ))}
      </Table>
      <Pagination page={page} pageCount={Math.max(1, Math.ceil(total / PAGE_SIZE))} basePath="/admin/newsletter" params={{}} />
    </>
  );
}
