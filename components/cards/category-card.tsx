import Link from "next/link";
import { Category } from "@/types";
import { cn } from "@/lib/utils";
import { DynamicIcon } from "@/components/ui/dynamic-icon";

interface CategoryCardProps {
  category: Category;
  /** Show which directory the category belongs to (for mixed lists). */
  showDirectory?: boolean;
  className?: string;
}

export function CategoryCard({ category, showDirectory = false, className }: CategoryCardProps) {
  const { directory } = category;
  const noun = (category.toolCount === 1 ? directory.itemSingular : directory.itemPlural).toLowerCase();

  return (
    <Link
      href={`/${directory.slug}/category/${category.slug}`}
      className={cn(
        "group relative flex h-full flex-col items-center justify-center p-6 rounded-2xl border border-border bg-card transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-primary/20",
        className
      )}
    >
      <div
        className="flex h-14 w-14 items-center justify-center rounded-2xl mb-4 transition-transform group-hover:scale-110"
        style={{ backgroundColor: `${category.color}15` }}
      >
        <DynamicIcon name={category.icon} className="h-7 w-7" style={{ color: category.color }} />
      </div>
      <h3 className="font-semibold text-base mb-1 text-center">{category.name}</h3>
      {showDirectory && (
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
          {directory.name}
        </p>
      )}
      <p className="text-xs text-muted-foreground text-center line-clamp-2 mb-2">
        {category.description}
      </p>
      <span className="text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
        {category.toolCount} {noun}
      </span>
    </Link>
  );
}
