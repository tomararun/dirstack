import { SiteHeader } from "@/components/layout/site-header";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

// Every admin page and every admin server action also calls requireAdmin()
// itself: layouts are not re-run on each navigation, and server actions can
// be called directly without loading any page.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const pending = await prisma.listing.count({ where: { status: "PENDING" } });
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
            <aside className="lg:w-52 lg:shrink-0">
              <p className="mb-2 hidden px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground lg:block">
                Admin
              </p>
              <AdminNav pending={pending} />
            </aside>
            <div className="min-w-0 flex-1">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
