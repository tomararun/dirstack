import Link from "next/link";
import { Directory } from "@/types";
import { cn } from "@/lib/utils";
import { DynamicIcon } from "@/components/ui/dynamic-icon";
import { ArrowRight } from "lucide-react";

interface DirectoryCardProps {
  directory: Directory;
  className?: string;
}

export function DirectoryCard({ directory, className }: DirectoryCardProps) {
  const noun = (
    directory.listingCount === 1 ? directory.itemSingular : directory.itemPlural
  ).toLowerCase();

  return (
    <Link
      href={`/${directory.slug}`}
      className={cn(
        "group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-primary/20",
        className
      )}
    >
      <div
        className="flex h-12 w-12 items-center justify-center rounded-xl mb-4"
        style={{ backgroundColor: `${directory.color}15` }}
      >
        <DynamicIcon name={directory.icon} className="h-6 w-6" style={{ color: directory.color }} />
      </div>
      <h3 className="font-semibold text-lg mb-1 group-hover:text-primary transition-colors">
        {directory.name}
      </h3>
      <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
        {directory.description || directory.tagline}
      </p>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          {directory.listingCount > 0 ? `${directory.listingCount} ${noun}` : "Just opened"}
        </span>
        <span className="flex items-center gap-1 font-medium text-primary group-hover:gap-2 transition-all">
          Browse
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
