import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";

export const dynamic = "force-dynamic";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 pt-16">{children}</main>
      <Footer />
    </div>
  );
}
