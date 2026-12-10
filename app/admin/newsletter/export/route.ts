import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { toCsv } from "@/lib/admin/csv";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

// GET /admin/newsletter/export -> CSV of confirmed subscribers, with each
// person's unsubscribe link for the email tool to include.
export async function GET() {
  const user = await getSessionUser();
  if (user?.role !== "ADMIN") return new Response("Forbidden", { status: 403 });

  const subscribers = await prisma.newsletterSubscriber.findMany({
    where: { status: "CONFIRMED" },
    orderBy: { confirmedAt: "asc" },
    select: { email: true, confirmedAt: true, token: true },
  });
  const rows = [
    ["email", "confirmed_at", "unsubscribe_url"],
    ...subscribers.map((s) => [
      s.email,
      s.confirmedAt?.toISOString() ?? "",
      `${siteUrl}/newsletter/unsubscribe?token=${encodeURIComponent(s.token)}`,
    ]),
  ];
  const date = new Date().toISOString().slice(0, 10);

  return new Response(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="newsletter-subscribers-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
