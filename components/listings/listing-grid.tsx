"use client";

import { motion } from "framer-motion";
import { Listing } from "@/types";
import { ToolCard } from "@/components/cards/tool-card";

interface ListingGridProps {
  listings: Listing[];
  showDirectory?: boolean;
}

export function ListingGrid({ listings, showDirectory = false }: ListingGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {listings.map((listing, i) => (
        <motion.div
          key={listing.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.05 }}
        >
          <ToolCard tool={listing} showDirectory={showDirectory} />
        </motion.div>
      ))}
    </div>
  );
}
