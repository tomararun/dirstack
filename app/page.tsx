import { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/sections/hero-section";
import { DirectoriesSection } from "@/components/sections/directories-section";
import { ListingsSection } from "@/components/sections/listings-section";
import { CategoriesSection } from "@/components/sections/categories-section";
import { CollectionsSection } from "@/components/sections/collections-section";
import { NewsletterSection } from "@/components/sections/newsletter-section";
import {
  getCategories,
  getCollections,
  getListings,
  getPublishedDirectories,
  getSiteStats,
} from "@/lib/db/queries";

// Rendered per request so admin changes (publishing or shutting down a
// directory, approving a listing) show up immediately.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Every AI Directory in One Place",
  description:
    "Curated directories of AI tools, newsletters, guides, automations, courses and startups. Search them all at once.",
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const [stats, directories, featured, trending, newest, categories, collections] =
    await Promise.all([
      getSiteStats(),
      getPublishedDirectories(),
      getListings({ featured: true, limit: 6 }),
      getListings({ trending: true, limit: 8 }),
      getListings({ sort: "newest", limit: 8 }),
      getCategories(),
      getCollections({ featured: true }),
    ]);

  const popularCategories = categories
    .filter((category) => category.toolCount > 0)
    .sort((a, b) => b.toolCount - a.toolCount)
    .slice(0, 12);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <HeroSection stats={stats} />
        <DirectoriesSection directories={directories} />
        <ListingsSection kind="featured" listings={featured} />
        <ListingsSection kind="trending" listings={trending} muted />
        <ListingsSection kind="new" listings={newest} />
        <CategoriesSection categories={popularCategories} />
        <CollectionsSection collections={collections} />
        <NewsletterSection />
      </main>
      <Footer />
    </div>
  );
}
