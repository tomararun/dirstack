import Link from "next/link";
import { Collection } from "@/types";
import { CollectionCard } from "@/components/cards/collection-card";
import { Button } from "@/components/ui/button";
import { FolderOpen, ArrowRight } from "lucide-react";

interface CollectionsSectionProps {
  collections: Collection[];
}

export function CollectionsSection({ collections }: CollectionsSectionProps) {
  if (collections.length === 0) return null;

  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <FolderOpen className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">Collections</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold">Curated Collections</h2>
            <p className="text-muted-foreground mt-1">Hand-picked sets for specific needs</p>
          </div>
          <Link href="/collections" className="hidden sm:block">
            <Button variant="ghost" className="gap-2">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {collections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      </div>
    </section>
  );
}
