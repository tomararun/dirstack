"use client";

import Link from "next/link";
import { Collection } from "@/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ListingLogo } from "@/components/ui/listing-logo";
import { FolderOpen, ArrowRight } from "lucide-react";

interface CollectionCardProps {
  collection: Collection;
  className?: string;
}

export function CollectionCard({ collection, className }: CollectionCardProps) {
  return (
    <Link
      href={`/collections/${collection.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
        className
      )}
    >
      <div className="relative h-32 overflow-hidden bg-gradient-to-br from-primary/5 to-primary/10">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex -space-x-3">
            {collection.tools.slice(0, 4).map((tool, i) => (
              <div
                key={tool.id}
                className="h-10 w-10 rounded-full border-2 border-card overflow-hidden bg-muted"
                style={{ zIndex: 4 - i }}
              >
                <ListingLogo src={tool.logo} name={tool.name} size={40} />
              </div>
            ))}
            {collection.tools.length > 4 && (
              <div className="h-10 w-10 rounded-full border-2 border-card bg-muted flex items-center justify-center text-xs font-medium">
                +{collection.tools.length - 4}
              </div>
            )}
          </div>
        </div>
        {collection.isFeatured && (
          <div className="absolute top-3 right-3">
            <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 text-xs">
              Featured
            </Badge>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2 mb-2">
          <FolderOpen className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            Collection
          </span>
        </div>
        <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">
          {collection.name}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
          {collection.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {collection.tools.length} {collection.tools.length === 1 ? "listing" : "listings"}
          </span>
          <span className="flex items-center gap-1 text-sm font-medium text-primary group-hover:gap-2 transition-all">
            View Collection
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
