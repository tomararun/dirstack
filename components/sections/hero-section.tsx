"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ArrowRight, Sparkles, Compass, FolderOpen, Layers } from "lucide-react";
import { motion } from "framer-motion";
import { SiteStats } from "@/types";

interface HeroSectionProps {
  stats: SiteStats;
}

export function HeroSection({ stats }: HeroSectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  // Real counts only. Tiles for things that don't exist yet are left out.
  const tiles = [
    { icon: Compass, value: stats.directories, label: stats.directories === 1 ? "Directory" : "Directories" },
    { icon: Sparkles, value: stats.listings, label: stats.listings === 1 ? "Listing" : "Listings" },
    { icon: Layers, value: stats.categories, label: stats.categories === 1 ? "Category" : "Categories" },
    { icon: FolderOpen, value: stats.collections, label: stats.collections === 1 ? "Collection" : "Collections" },
  ].filter((tile) => tile.value > 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <section className="relative overflow-hidden pt-32 pb-20 lg:pt-40 lg:pb-28">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-primary/3 rounded-full blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-4 py-1.5 text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              Tools, newsletters, guides, courses and more
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6"
          >
            Every AI directory, <span className="text-primary">in one place</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto"
          >
            Curated directories for the things you need to build, ship and grow. Search them all at
            once, or browse one at a time.
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            onSubmit={handleSearch}
            role="search"
            className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto mb-10"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search all directories..."
                aria-label="Search all directories"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-12 pl-10 pr-4 text-base rounded-xl"
              />
            </div>
            <Button type="submit" size="lg" className="h-12 px-6 rounded-xl gap-2">
              Search
              <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-wrap justify-center gap-4"
          >
            <Link href="/#directories">
              <Button variant="outline" size="sm" className="rounded-full">
                Browse Directories
              </Button>
            </Link>
            <Link href="/submit">
              <Button variant="outline" size="sm" className="rounded-full">
                Submit a Listing
              </Button>
            </Link>
          </motion.div>
        </div>

        {tiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-16 lg:mt-20"
          >
            <div className="flex flex-wrap justify-center gap-4 lg:gap-8 max-w-3xl mx-auto">
              {tiles.map((tile) => (
                <div
                  key={tile.label}
                  className="flex w-36 flex-col items-center p-4 rounded-2xl bg-card border border-border"
                >
                  <tile.icon className="h-5 w-5 text-primary mb-2" />
                  <span className="text-2xl font-bold">{tile.value}</span>
                  <span className="text-xs text-muted-foreground">{tile.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
