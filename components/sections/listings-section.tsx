"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Sparkles, TrendingUp } from "lucide-react";
import { Listing } from "@/types";
import { ToolCard } from "@/components/cards/tool-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const KINDS = {
  featured: {
    icon: Sparkles,
    label: "Featured",
    accent: "text-amber-600 dark:text-amber-400",
    iconColor: "text-amber-500",
    title: "Featured Listings",
    subtitle: "Hand-picked across every directory",
    href: "/search?filter=featured",
  },
  trending: {
    icon: TrendingUp,
    label: "Trending",
    accent: "text-rose-600 dark:text-rose-400",
    iconColor: "text-rose-500",
    title: "Trending Now",
    subtitle: "What people are looking at this week",
    href: "/search?filter=trending",
  },
  new: {
    icon: Clock,
    label: "New",
    accent: "text-emerald-600 dark:text-emerald-400",
    iconColor: "text-emerald-500",
    title: "Recently Listed",
    subtitle: "The latest additions across every directory",
    href: "/search?filter=new",
  },
} as const;

interface ListingsSectionProps {
  kind: keyof typeof KINDS;
  listings: Listing[];
  muted?: boolean;
}

/** A homepage row of listings. Renders nothing when there are none. */
export function ListingsSection({ kind, listings, muted = false }: ListingsSectionProps) {
  if (listings.length === 0) return null;

  const config = KINDS[kind];
  const featured = kind === "featured";

  return (
    <section className={cn("py-16 lg:py-24", muted && "bg-muted/30")}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <config.icon className={cn("h-5 w-5", config.iconColor)} />
              <span className={cn("text-sm font-medium", config.accent)}>{config.label}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold">{config.title}</h2>
            <p className="text-muted-foreground mt-1">{config.subtitle}</p>
          </div>
          <Link href={config.href} className="hidden sm:block">
            <Button variant="ghost" className="gap-2">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div
          className={cn(
            "grid grid-cols-1 sm:grid-cols-2",
            featured ? "lg:grid-cols-3 gap-6" : "lg:grid-cols-3 xl:grid-cols-4 gap-5"
          )}
        >
          {listings.map((listing, i) => (
            <motion.div
              key={listing.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <ToolCard tool={listing} variant={featured ? "featured" : "default"} showDirectory />
            </motion.div>
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link href={config.href}>
            <Button variant="outline" className="gap-2">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
