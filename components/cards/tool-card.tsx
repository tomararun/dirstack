"use client";

import Link from "next/link";
import Image from "next/image";
import { Listing } from "@/types";
import { cn, formatNumber, getPricingColor, getPricingLabel } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ListingLogo } from "@/components/ui/listing-logo";
import { Star, Bookmark, ArrowRight, Sparkles } from "lucide-react";
import { useBookmarks } from "@/components/bookmarks/bookmarks-provider";

interface ToolCardProps {
  tool: Listing;
  variant?: "default" | "featured" | "compact";
  /** Show which directory the listing belongs to (for mixed lists). */
  showDirectory?: boolean;
  className?: string;
}

function Rating({ tool, className }: { tool: Listing; className?: string }) {
  if (tool.reviewCount === 0) return null;
  return (
    <span className={cn("flex items-center gap-1", className)}>
      <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
      <span className="font-medium">{tool.rating}</span>
      <span className="opacity-70">({formatNumber(tool.reviewCount)})</span>
    </span>
  );
}

function PricingBadge({ tool, className }: { tool: Listing; className?: string }) {
  if (!tool.pricing) return null;
  return (
    <Badge variant="outline" className={cn("text-xs", getPricingColor(tool.pricing), className)}>
      {getPricingLabel(tool.pricing)}
    </Badge>
  );
}

export function ToolCard({ tool, variant = "default", showDirectory = false, className }: ToolCardProps) {
  const bookmarks = useBookmarks();
  const isBookmarked = bookmarks.isBookmarked(tool.id);
  const href = `/${tool.directory.slug}/${tool.slug}`;
  const context = showDirectory ? tool.directory.name : tool.category?.name;

  if (variant === "featured") {
    return (
      <Link
        href={href}
        className={cn(
          "group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
          className
        )}
      >
        {tool.isFeatured && (
          <div className="absolute top-3 right-3 z-10">
            <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20">
              <Sparkles className="h-3 w-3 mr-1" />
              Featured
            </Badge>
          </div>
        )}

        <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary/10 to-primary/30">
          {tool.logo && (
            <Image
              src={tool.logo}
              alt=""
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-white/90 backdrop-blur-sm overflow-hidden shrink-0">
                <ListingLogo src={tool.logo} name={tool.name} size={40} />
              </div>
              <div className="min-w-0">
                <h3 className="text-white font-semibold text-sm truncate">{tool.name}</h3>
                <Rating tool={tool} className="text-white/90 text-xs" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col flex-1 p-4">
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3 flex-1">
            {tool.description}
          </p>

          <div className="flex items-center justify-between mt-auto">
            <div className="flex items-center gap-2 min-w-0">
              <PricingBadge tool={tool} />
              {context && <span className="text-xs text-muted-foreground truncate">{context}</span>}
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "compact") {
    return (
      <Link
        href={href}
        className={cn(
          "group flex items-center gap-3 p-3 rounded-xl border border-border bg-card transition-all hover:bg-accent/50",
          className
        )}
      >
        <div className="h-10 w-10 rounded-lg overflow-hidden shrink-0 bg-muted">
          <ListingLogo src={tool.logo} name={tool.name} size={40} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm truncate">{tool.name}</h4>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Rating tool={tool} />
            <PricingBadge tool={tool} className="text-[10px] px-1.5 py-0" />
            {!tool.pricing && tool.reviewCount === 0 && context && (
              <span className="truncate">{context}</span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div
      className={cn(
        "group relative flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-12 w-12 rounded-xl overflow-hidden bg-muted shrink-0">
            <ListingLogo src={tool.logo} name={tool.name} size={48} />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-base truncate group-hover:text-primary transition-colors">
              <Link href={href} className="after:absolute after:inset-0">
                {tool.name}
              </Link>
            </h3>
            <div className="flex items-center gap-2 mt-0.5 text-sm">
              <Rating tool={tool} />
              {tool.isNew && (
                <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-[10px] px-1.5 py-0">
                  New
                </Badge>
              )}
            </div>
          </div>
        </div>
        <button
          onClick={() => bookmarks.toggle(tool.id)}
          disabled={bookmarks.pending(tool.id)}
          aria-pressed={isBookmarked}
          className={cn(
            "relative z-10 p-1.5 rounded-lg transition-colors shrink-0",
            isBookmarked
              ? "text-primary bg-primary/10"
              : "text-muted-foreground hover:text-foreground hover:bg-accent"
          )}
          aria-label={isBookmarked ? `Remove ${tool.name} from saved` : `Save ${tool.name}`}
        >
          <Bookmark className={cn("h-4 w-4", isBookmarked && "fill-current")} />
        </button>
      </div>

      <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
        {tool.description}
      </p>

      {tool.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {tool.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
        <PricingBadge tool={tool} />
        <span className="text-xs text-muted-foreground truncate">{context}</span>
        <span className="ml-auto flex items-center gap-1 text-xs font-medium text-muted-foreground group-hover:text-primary transition-colors">
          View
          <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </div>
  );
}
