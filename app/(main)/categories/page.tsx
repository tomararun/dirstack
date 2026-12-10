import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCategories, getPublishedDirectories } from "@/lib/db/queries";
import { CategoryCard } from "@/components/cards/category-card";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse every directory by category.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const [directories, categories] = await Promise.all([
    getPublishedDirectories(),
    getCategories(),
  ]);

  const groups = directories
    .map((directory) => ({
      directory,
      categories: categories.filter((c) => c.directory.slug === directory.slug),
    }))
    .filter((group) => group.categories.length > 0);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Categories</h1>
        <p className="text-muted-foreground">Browse each directory by category</p>
      </div>

      {groups.length === 0 && (
        <p className="text-center text-muted-foreground py-20">No categories yet.</p>
      )}

      <div className="space-y-12">
        {groups.map(({ directory, categories }) => (
          <section key={directory.slug} aria-labelledby={`dir-${directory.slug}`}>
            <div className="flex items-end justify-between mb-5">
              <h2 id={`dir-${directory.slug}`} className="text-xl font-bold">
                {directory.name}
              </h2>
              <Link
                href={`/${directory.slug}`}
                className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                View all {directory.itemPlural.toLowerCase()}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
