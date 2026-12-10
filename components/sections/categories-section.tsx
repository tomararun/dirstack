import Link from "next/link";
import { Category } from "@/types";
import { CategoryCard } from "@/components/cards/category-card";
import { Button } from "@/components/ui/button";
import { Layers, ArrowRight } from "lucide-react";

interface CategoriesSectionProps {
  categories: Category[];
}

export function CategoriesSection({ categories }: CategoriesSectionProps) {
  if (categories.length === 0) return null;

  return (
    <section className="py-16 lg:py-24 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Layers className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">Categories</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold">Popular Categories</h2>
            <p className="text-muted-foreground mt-1">The busiest categories across the directories</p>
          </div>
          <Link href="/categories" className="hidden sm:block">
            <Button variant="ghost" className="gap-2">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} showDirectory />
          ))}
        </div>
      </div>
    </section>
  );
}
