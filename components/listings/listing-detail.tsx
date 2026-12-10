"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Listing, Review } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ListingLogo } from "@/components/ui/listing-logo";
import { ToolCard } from "@/components/cards/tool-card";
import { cn, formatDate, formatNumber, getPricingColor, getPricingLabel } from "@/lib/utils";
import {
  Star,
  Bookmark,
  ExternalLink,
  Check,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ThumbsUp,
  Calendar,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useBookmarks } from "@/components/bookmarks/bookmarks-provider";
import { ReviewForm } from "./review-form";

type Tab = "overview" | "pricing" | "reviews";

/** What the person looking at the page may do with reviews. */
export type ReviewViewer =
  | { state: "signed-out" }
  | { state: "unverified" }
  | { state: "own-listing"; userId: string }
  | {
      state: "can-review";
      userId: string;
      existing?: { id: string; rating: number; title: string; content: string };
    };

interface ListingDetailProps {
  tool: Listing;
  reviews: Review[];
  similarTools: Listing[];
  viewer: ReviewViewer;
  /** Path of this page, to come back to after logging in. */
  path: string;
}

function ReviewPrompt({ viewer, listingId, path }: { viewer: ReviewViewer; listingId: string; path: string }) {
  if (viewer.state === "can-review") {
    // Not keyed on the review: remounting after the first post would wipe the
    // "review posted" confirmation.
    return <ReviewForm listingId={listingId} existing={viewer.existing} />;
  }
  const message =
    viewer.state === "signed-out" ? (
      <>
        <Link href={`/login?callbackUrl=${encodeURIComponent(`${path}?tab=reviews`)}`} className="font-medium text-primary hover:underline">
          Log in
        </Link>{" "}
        to write a review.
      </>
    ) : viewer.state === "unverified" ? (
      <>
        Confirm your email address to write reviews.{" "}
        <Link href="/dashboard" className="font-medium text-primary hover:underline">
          Resend the link
        </Link>
      </>
    ) : (
      "You submitted this listing, so you can't review it."
    );
  return <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">{message}</p>;
}

interface Tier {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

function getTiers(tool: Listing): Tier[] {
  const details = tool.pricingDetails;
  if (!details) return [];
  const tiers: Tier[] = [];
  if (details.free) tiers.push({ name: "Free", price: "$0", ...details.free });
  if (details.starter) {
    const { price, ...rest } = details.starter;
    tiers.push({ name: "Starter", price: `$${price}`, highlighted: true, ...rest });
  }
  if (details.pro) {
    const { price, ...rest } = details.pro;
    tiers.push({ name: "Pro", price: `$${price}`, ...rest });
  }
  if (details.enterprise) tiers.push({ name: "Enterprise", ...details.enterprise });
  return tiers;
}

export function ListingDetail({
  tool,
  reviews,
  similarTools,
  viewer,
  path,
  initialTab,
  savedByViewer,
}: ListingDetailProps & { initialTab?: Tab; savedByViewer: boolean }) {
  const bookmarks = useBookmarks();
  const isBookmarked = bookmarks.ready ? bookmarks.isBookmarked(tool.id) : savedByViewer;
  // The server's count, adjusted when this person saves / un-saves here.
  const savedCount = Math.max(0, tool.bookmarks - Number(savedByViewer) + Number(isBookmarked));
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>(initialTab ?? "overview");

  const { directory } = tool;
  const tiers = getTiers(tool);
  const tabs: Tab[] = directory.showPricing
    ? ["overview", "pricing", "reviews"]
    : ["overview", "reviews"];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
        <Link href={`/${directory.slug}`} className="hover:text-foreground transition-colors">
          {directory.name}
        </Link>
        {tool.category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/${directory.slug}/category/${tool.category.slug}`}
              className="hover:text-foreground transition-colors"
            >
              {tool.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground truncate">{tool.name}</span>
      </nav>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/5 via-background to-primary/10 border border-border p-8 lg:p-12 mb-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="shrink-0">
            <div className="h-24 w-24 lg:h-32 lg:w-32 rounded-2xl overflow-hidden bg-muted border border-border">
              <ListingLogo src={tool.logo} name={tool.name} size={128} />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {tool.pricing && (
                <Badge variant="outline" className={cn(getPricingColor(tool.pricing))}>
                  {getPricingLabel(tool.pricing)}
                </Badge>
              )}
              {tool.isFeatured && (
                <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20">
                  Featured
                </Badge>
              )}
              {tool.isNew && (
                <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                  New
                </Badge>
              )}
            </div>

            <h1 className="text-3xl lg:text-4xl font-bold mb-3">{tool.name}</h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">{tool.description}</p>

            <div className="flex flex-wrap items-center gap-4 mb-6">
              {tool.reviewCount > 0 && (
                <>
                  <div className="flex items-center gap-1.5">
                    <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
                    <span className="font-semibold text-lg">{tool.rating}</span>
                    <span className="text-muted-foreground">
                      ({formatNumber(tool.reviewCount)} {tool.reviewCount === 1 ? "review" : "reviews"})
                    </span>
                  </div>
                  <Separator orientation="vertical" className="h-5 hidden sm:block" />
                </>
              )}
              {savedCount > 0 && (
                <>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Bookmark className="h-4 w-4" />
                    <span>{formatNumber(savedCount)} saved</span>
                  </div>
                  <Separator orientation="vertical" className="h-5 hidden sm:block" />
                </>
              )}
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Added {formatDate(tool.createdAt)}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="gap-2">
                  Visit Website
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
              <Button
                variant="outline"
                size="lg"
                className="gap-2"
                onClick={() => bookmarks.toggle(tool.id)}
                disabled={bookmarks.pending(tool.id)}
                aria-pressed={isBookmarked}
              >
                <Bookmark className={cn("h-4 w-4", isBookmarked && "fill-current")} />
                {isBookmarked ? "Saved" : "Save"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Screenshots */}
      {tool.screenshots.length > 0 && (
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tool.screenshots.map((screenshot, i) => (
              <div
                key={i}
                className="relative aspect-video rounded-2xl overflow-hidden border border-border bg-muted"
              >
                <Image
                  src={screenshot}
                  alt={`${tool.name} screenshot ${i + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-8 border-b border-border" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab}
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-3 text-sm font-medium capitalize border-b-2 transition-colors",
              activeTab === tab
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <section>
                  <h2 className="text-xl font-bold mb-4">About {tool.name}</h2>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                    {tool.longDescription || tool.description}
                  </p>
                </section>

                {tool.features.length > 0 && (
                  <section>
                    <h2 className="text-xl font-bold mb-4">Highlights</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {tool.features.map((feature, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-muted/50">
                          <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="h-3 w-3 text-primary" />
                          </div>
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {tool.faq && tool.faq.length > 0 && (
                  <section>
                    <h2 className="text-xl font-bold mb-4">Frequently Asked Questions</h2>
                    <div className="space-y-2">
                      {tool.faq.map((faq, i) => (
                        <div key={i} className="border border-border rounded-xl overflow-hidden">
                          <button
                            onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                            aria-expanded={expandedFaq === i}
                            className="flex items-center justify-between w-full p-4 text-left hover:bg-muted/50 transition-colors"
                          >
                            <span className="font-medium text-sm">{faq.question}</span>
                            {expandedFaq === i ? (
                              <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                            )}
                          </button>
                          <AnimatePresence>
                            {expandedFaq === i && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                <p className="px-4 pb-4 text-sm text-muted-foreground">{faq.answer}</p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </motion.div>
            )}

            {activeTab === "pricing" && (
              <motion.div
                key="pricing"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {tiers.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tiers.map((tier) => (
                      <div
                        key={tier.name}
                        className={cn(
                          "relative p-6 rounded-2xl bg-card",
                          tier.highlighted ? "border-2 border-primary" : "border border-border"
                        )}
                      >
                        {tier.highlighted && (
                          <div className="absolute -top-3 left-4 px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
                            Popular
                          </div>
                        )}
                        <h3 className="text-lg font-bold mb-1">{tier.name}</h3>
                        <p className="text-sm text-muted-foreground mb-4">{tier.description}</p>
                        <div className="text-3xl font-bold mb-4">
                          {tier.price}
                          {tier.period && (
                            <span className="text-base font-normal text-muted-foreground">
                              /{tier.period}
                            </span>
                          )}
                        </div>
                        <ul className="space-y-2">
                          {tier.features.map((feature, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm">
                              <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      {tool.pricing
                        ? `${getPricingLabel(tool.pricing)}. See the website for current plans.`
                        : "Pricing information not available."}
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "reviews" && (
              <motion.div
                key="reviews"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <h2 className="text-xl font-bold">Reviews ({reviews.length})</h2>
                <ReviewPrompt viewer={viewer} listingId={tool.id} path={path} />
                {reviews.length > 0 ? (
                  reviews.map((review) => (
                    <div key={review.id} className="p-5 rounded-2xl border border-border bg-card">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                            {review.userName
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-medium text-sm">
                              {review.userName}
                              {"userId" in viewer && viewer.userId === review.userId && (
                                <span className="ml-1.5 text-xs font-normal text-muted-foreground">(you)</span>
                              )}
                            </p>
                            <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
                          </div>
                        </div>
                        <div
                          className="flex items-center gap-1"
                          aria-label={`${review.rating} out of 5 stars`}
                        >
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                "h-4 w-4",
                                i < review.rating ? "text-amber-400 fill-amber-400" : "text-muted"
                              )}
                            />
                          ))}
                        </div>
                      </div>
                      <h4 className="font-semibold mb-2">{review.title}</h4>
                      <p className="text-sm text-muted-foreground mb-3">{review.content}</p>
                      {review.helpful > 0 && (
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <ThumbsUp className="h-3.5 w-3.5" />
                          {review.helpful} found this helpful
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 border border-dashed border-border rounded-2xl">
                    <p className="text-muted-foreground">No reviews yet.</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {tool.attributes.length > 0 && (
            <div className="p-5 rounded-2xl border border-border bg-card">
              <h3 className="font-semibold mb-4">Details</h3>
              <dl className="space-y-3 text-sm">
                {tool.attributes.map((attribute) => (
                  <div key={attribute.key} className="flex items-start justify-between gap-4">
                    <dt className="text-muted-foreground">{attribute.label}</dt>
                    <dd className="font-medium text-right break-words min-w-0">
                      {attribute.type === "url" ? (
                        <a
                          href={attribute.value}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          {attribute.value.replace(/^https?:\/\//, "")}
                        </a>
                      ) : (
                        attribute.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {(tool.categories.length > 0 || tool.tags.length > 0) && (
            <div className="p-5 rounded-2xl border border-border bg-card">
              {tool.categories.length > 0 && (
                <>
                  <h3 className="font-semibold mb-4">Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {tool.categories.map((cat) => (
                      <Link key={cat.id} href={`/${directory.slug}/category/${cat.slug}`}>
                        <Badge variant="secondary">{cat.name}</Badge>
                      </Link>
                    ))}
                  </div>
                </>
              )}
              {tool.categories.length > 0 && tool.tags.length > 0 && <Separator className="my-4" />}
              {tool.tags.length > 0 && (
                <>
                  <h3 className="font-semibold mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {tool.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2.5 py-1 rounded-full bg-muted text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {similarTools.length > 0 && (
            <div className="p-5 rounded-2xl border border-border bg-card">
              <h3 className="font-semibold mb-4">Similar {directory.itemPlural}</h3>
              <div className="space-y-3">
                {similarTools.map((t) => (
                  <ToolCard key={t.id} tool={t} variant="compact" />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
