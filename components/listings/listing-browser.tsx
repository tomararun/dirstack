"use client";

import { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Category, Directory, Listing } from "@/types";
import { ToolCard } from "@/components/cards/tool-card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, SlidersHorizontal, X, Grid3X3, List, PlusCircle } from "lucide-react";
import { cn, getPricingLabel } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

type ViewMode = "grid" | "list";
type SortOption = "popular" | "newest" | "rating";
type PricingFilter = "all" | "free" | "freemium" | "paid";

interface ListingBrowserProps {
  directory: Directory;
  listings: Listing[];
  categories: Category[];
}

function parseSort(value: string | null): SortOption {
  return value === "newest" || value === "rating" ? value : "popular";
}

function BrowserContent({ directory, listings, categories }: ListingBrowserProps) {
  const searchParams = useSearchParams();
  const initialFeatured = searchParams.get("featured") === "true";
  const plural = directory.itemPlural.toLowerCase();

  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [pricingFilter, setPricingFilter] = useState<PricingFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>(parseSort(searchParams.get("sort")));
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let result = [...listings];

    if (initialFeatured) {
      result = result.filter((t) => t.isFeatured);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    if (selectedCategories.length > 0) {
      result = result.filter((t) => t.categories.some((c) => selectedCategories.includes(c.slug)));
    }

    if (pricingFilter !== "all") {
      result = result.filter((t) => t.pricing === pricingFilter);
    }

    switch (sortBy) {
      case "popular":
        result.sort((a, b) => b.bookmarks - a.bookmarks);
        break;
      case "newest":
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
    }

    return result;
  }, [listings, searchQuery, selectedCategories, pricingFilter, sortBy, initialFeatured]);

  const toggleCategory = (slug: string) => {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
    setPricingFilter("all");
    setSortBy("popular");
  };

  const activeFilterCount =
    selectedCategories.length + (pricingFilter !== "all" ? 1 : 0) + (searchQuery ? 1 : 0);
  const hasFilterPanel = categories.length > 0 || directory.showPricing;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            {initialFeatured ? `Featured ${directory.itemPlural}` : directory.name}
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            {directory.description || directory.tagline}
          </p>
        </div>
        <Link href={`/submit?directory=${directory.slug}`} className="shrink-0">
          <Button variant="outline" className="gap-2">
            <PlusCircle className="h-4 w-4" />
            Submit a {directory.itemSingular.toLowerCase()}
          </Button>
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-2xl">
          <h2 className="text-lg font-semibold mb-2">No {plural} listed yet</h2>
          <p className="text-muted-foreground mb-6">
            This directory just opened. Be the first to add one.
          </p>
          <Link href={`/submit?directory=${directory.slug}`}>
            <Button className="gap-2">
              <PlusCircle className="h-4 w-4" />
              Submit a {directory.itemSingular.toLowerCase()}
            </Button>
          </Link>
        </div>
      ) : (
        <>
          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder={`Search ${plural}...`}
                aria-label={`Search ${plural}`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              {hasFilterPanel && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className={cn(showFilters && "bg-accent")}
                  aria-expanded={showFilters}
                >
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Filters
                  {activeFilterCount > 0 && (
                    <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px]">
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              )}
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-36"
                aria-label="Sort by"
              >
                <option value="popular">Popular</option>
                <option value="newest">Newest</option>
                <option value="rating">Rating</option>
              </Select>
              <div className="flex border rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "p-2 transition-colors",
                    viewMode === "grid" ? "bg-accent" : "hover:bg-accent/50"
                  )}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "p-2 transition-colors",
                    viewMode === "list" ? "bg-accent" : "hover:bg-accent/50"
                  )}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Filters Panel */}
          <AnimatePresence>
            {showFilters && hasFilterPanel && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="bg-card border border-border rounded-xl p-5 mb-6 space-y-4">
                  {categories.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium mb-3">Categories</h3>
                      <div className="flex flex-wrap gap-2">
                        {categories.map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => toggleCategory(cat.slug)}
                            aria-pressed={selectedCategories.includes(cat.slug)}
                            className={cn(
                              "px-3 py-1.5 rounded-full text-xs font-medium transition-colors border",
                              selectedCategories.includes(cat.slug)
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-muted text-muted-foreground border-border hover:border-primary/30"
                            )}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {directory.showPricing && (
                    <div>
                      <h3 className="text-sm font-medium mb-3">Pricing</h3>
                      <div className="flex flex-wrap gap-2">
                        {(["all", "free", "freemium", "paid"] as PricingFilter[]).map((p) => (
                          <button
                            key={p}
                            onClick={() => setPricingFilter(p)}
                            aria-pressed={pricingFilter === p}
                            className={cn(
                              "px-3 py-1.5 rounded-full text-xs font-medium transition-colors border",
                              pricingFilter === p
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-muted text-muted-foreground border-border hover:border-primary/30"
                            )}
                          >
                            {p === "all" ? "All" : getPricingLabel(p)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeFilterCount > 0 && (
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-2">
                      <X className="h-3.5 w-3.5" />
                      Clear all filters
                    </Button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results count */}
          <p className="text-sm text-muted-foreground mb-6">
            Showing <span className="font-medium text-foreground">{filtered.length}</span>{" "}
            {filtered.length === 1 ? directory.itemSingular.toLowerCase() : plural}
          </p>

          {/* Grid/List */}
          {filtered.length > 0 ? (
            <div
              className={cn(
                viewMode === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
                  : "flex flex-col gap-3"
              )}
            >
              {filtered.map((listing, i) => (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(i, 12) * 0.03 }}
                >
                  <ToolCard tool={listing} variant={viewMode === "list" ? "compact" : "default"} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No {plural} found</h3>
              <p className="text-muted-foreground mb-4">Try adjusting your search or filters</p>
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function ListingBrowser(props: ListingBrowserProps) {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
      <BrowserContent {...props} />
    </Suspense>
  );
}
