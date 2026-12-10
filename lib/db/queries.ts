import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { NEW_LISTING_DAYS } from "@/lib/site";
import type {
  BlogPost,
  Category,
  Collection,
  Directory,
  DirectoryField,
  DirectoryRef,
  FAQ,
  Listing,
  ListingAttribute,
  PricingDetails,
  PricingType,
  Review,
  SiteStats,
} from "@/types";

// Everything in this file returns only what the public may see: published
// listings inside published directories. Admin queries live elsewhere.

const PUBLIC_LISTING: Prisma.ListingWhereInput = {
  status: "PUBLISHED",
  directory: { status: "PUBLISHED" },
};

const listingInclude = {
  directory: true,
  primaryCategory: true,
  categories: true,
} satisfies Prisma.ListingInclude;

type ListingRow = Prisma.ListingGetPayload<{ include: typeof listingInclude }>;
type DirectoryRow = Prisma.DirectoryGetPayload<object>;

export type ListingSort = "popular" | "newest" | "rating";

function orderBy(sort: ListingSort): Prisma.ListingOrderByWithRelationInput[] {
  switch (sort) {
    case "newest":
      return [{ publishedAt: "desc" }, { createdAt: "desc" }];
    case "rating":
      return [{ ratingAvg: "desc" }, { reviewCount: "desc" }];
    default:
      return [{ bookmarkCount: "desc" }, { isFeatured: "desc" }, { createdAt: "desc" }];
  }
}

// --- mappers ---------------------------------------------------------------

function toDirectoryRef(d: DirectoryRow): DirectoryRef {
  return {
    slug: d.slug,
    name: d.name,
    itemSingular: d.itemSingular,
    itemPlural: d.itemPlural,
    showPricing: d.showPricing,
  };
}

function parseFields(value: Prisma.JsonValue): DirectoryField[] {
  return Array.isArray(value) ? (value as unknown as DirectoryField[]) : [];
}

function toDirectory(d: DirectoryRow, listingCount: number): Directory {
  return {
    ...toDirectoryRef(d),
    id: d.id,
    tagline: d.tagline,
    description: d.description,
    icon: d.icon,
    color: d.color,
    schemaType: d.schemaType,
    fields: parseFields(d.fields),
    status: d.status.toLowerCase() as Directory["status"],
    listingCount,
  };
}

function toAttributes(row: ListingRow): ListingAttribute[] {
  const values =
    row.attributes && typeof row.attributes === "object" && !Array.isArray(row.attributes)
      ? (row.attributes as Record<string, unknown>)
      : {};
  return parseFields(row.directory.fields)
    .map((field) => ({
      key: field.key,
      label: field.label,
      type: field.type,
      value: values[field.key] == null ? "" : String(values[field.key]),
    }))
    .filter((attribute) => attribute.value !== "");
}

function toListing(row: ListingRow): Listing {
  const publishedAt = row.publishedAt ?? row.createdAt;
  const ageMs = Date.now() - publishedAt.getTime();
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    longDescription: row.longDescription ?? undefined,
    logo: row.logo,
    screenshots: row.screenshots,
    websiteUrl: row.websiteUrl,
    directory: toDirectoryRef(row.directory),
    category: row.primaryCategory
      ? { id: row.primaryCategory.id, name: row.primaryCategory.name, slug: row.primaryCategory.slug }
      : null,
    categories: row.categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
    tags: row.tags,
    pricing: row.pricing ? (row.pricing.toLowerCase() as PricingType) : null,
    pricingDetails: (row.pricingDetails as PricingDetails | null) ?? undefined,
    rating: Math.round(row.ratingAvg * 10) / 10,
    reviewCount: row.reviewCount,
    features: row.features,
    attributes: toAttributes(row),
    isFeatured: row.isFeatured,
    isTrending: row.isTrending,
    isNew: ageMs < NEW_LISTING_DAYS * 24 * 60 * 60 * 1000,
    bookmarks: row.bookmarkCount,
    createdAt: publishedAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    faq: (row.faq as FAQ[] | null) ?? undefined,
  };
}

// --- directories -----------------------------------------------------------

export async function getPublishedDirectories(): Promise<Directory[]> {
  const rows = await prisma.directory.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { listings: { where: { status: "PUBLISHED" } } } } },
  });
  return rows.map((row) => toDirectory(row, row._count.listings));
}

// The by-slug lookups are wrapped in React's cache() so a page and its
// generateMetadata share one query per request.

/** Returns null for directories that are missing, in draft, or shut down. */
export const getDirectoryBySlug = cache(async (slug: string): Promise<Directory | null> => {
  const row = await prisma.directory.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { _count: { select: { listings: { where: { status: "PUBLISHED" } } } } },
  });
  return row ? toDirectory(row, row._count.listings) : null;
});

// --- listings --------------------------------------------------------------

export interface ListingFilter {
  directorySlug?: string;
  categorySlug?: string;
  featured?: boolean;
  trending?: boolean;
  search?: string;
  sort?: ListingSort;
  limit?: number;
}

export async function getListings(filter: ListingFilter = {}): Promise<Listing[]> {
  const where: Prisma.ListingWhereInput = { ...PUBLIC_LISTING };
  const and: Prisma.ListingWhereInput[] = [];

  if (filter.directorySlug) {
    where.directory = { status: "PUBLISHED", slug: filter.directorySlug };
  }
  if (filter.categorySlug) {
    and.push({
      OR: [
        { primaryCategory: { slug: filter.categorySlug } },
        { categories: { some: { slug: filter.categorySlug } } },
      ],
    });
  }
  if (filter.featured) where.isFeatured = true;
  if (filter.trending) where.isTrending = true;

  const q = filter.search?.trim();
  if (q) {
    and.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { tags: { has: q.toLowerCase() } },
      ],
    });
  }
  if (and.length > 0) where.AND = and;

  const rows = await prisma.listing.findMany({
    where,
    include: listingInclude,
    orderBy: orderBy(filter.sort ?? "popular"),
    take: filter.limit,
  });
  return rows.map(toListing);
}

export const getListingBySlug = cache(
  async (directorySlug: string, slug: string): Promise<Listing | null> => {
    const row = await prisma.listing.findFirst({
      where: { slug, status: "PUBLISHED", directory: { slug: directorySlug, status: "PUBLISHED" } },
      include: listingInclude,
    });
    return row ? toListing(row) : null;
  }
);

export async function getSimilarListings(listing: Listing, limit = 4): Promise<Listing[]> {
  if (!listing.category) return [];
  const rows = await prisma.listing.findMany({
    where: {
      ...PUBLIC_LISTING,
      id: { not: listing.id },
      primaryCategoryId: listing.category.id,
    },
    include: listingInclude,
    orderBy: orderBy("popular"),
    take: limit,
  });
  return rows.map(toListing);
}

export async function getReviewsByListing(listingId: string): Promise<Review[]> {
  const rows = await prisma.review.findMany({
    where: { listingId },
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((row) => ({
    id: row.id,
    toolId: row.listingId,
    userId: row.userId,
    userName: row.user.name || "Anonymous",
    userAvatar: row.user.image ?? undefined,
    rating: row.rating,
    title: row.title,
    content: row.content,
    createdAt: row.createdAt.toISOString(),
    helpful: row.helpful,
  }));
}

// --- per-user --------------------------------------------------------------

/** Published listings the user has bookmarked, most recently saved first. */
export async function getBookmarkedListings(userId: string): Promise<Listing[]> {
  const bookmarks = await prisma.bookmark.findMany({
    where: { userId, listing: PUBLIC_LISTING },
    include: { listing: { include: listingInclude } },
    orderBy: { createdAt: "desc" },
  });
  return bookmarks.map((bookmark) => toListing(bookmark.listing));
}

export interface Submission {
  id: string;
  name: string;
  slug: string;
  directoryName: string;
  directorySlug: string;
  status: "pending" | "published" | "rejected" | "archived";
  rejectionReason: string | null;
  submittedAt: string;
}

/** Everything the user has submitted, in any status. Only for their own dashboard. */
export async function getSubmissions(userId: string): Promise<Submission[]> {
  const rows = await prisma.listing.findMany({
    where: { submittedById: userId },
    include: { directory: true },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    directoryName: row.directory.name,
    directorySlug: row.directory.slug,
    status: row.status.toLowerCase() as Submission["status"],
    rejectionReason: row.rejectionReason,
    submittedAt: row.createdAt.toISOString(),
  }));
}

// --- categories ------------------------------------------------------------

const categoryInclude = {
  directory: true,
  _count: { select: { listings: { where: { status: "PUBLISHED" } } } },
} satisfies Prisma.CategoryInclude;

type CategoryRow = Prisma.CategoryGetPayload<{ include: typeof categoryInclude }>;

function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    icon: row.icon,
    color: row.color,
    toolCount: row._count.listings,
    directory: toDirectoryRef(row.directory),
  };
}

export async function getCategories(directorySlug?: string): Promise<Category[]> {
  const rows = await prisma.category.findMany({
    where: {
      directory: directorySlug
        ? { status: "PUBLISHED", slug: directorySlug }
        : { status: "PUBLISHED" },
    },
    include: categoryInclude,
    orderBy: [{ directory: { sortOrder: "asc" } }, { sortOrder: "asc" }, { name: "asc" }],
  });
  return rows.map(toCategory);
}

export const getCategory = cache(
  async (directorySlug: string, slug: string): Promise<Category | null> => {
    const row = await prisma.category.findFirst({
      where: { slug, directory: { slug: directorySlug, status: "PUBLISHED" } },
      include: categoryInclude,
    });
    return row ? toCategory(row) : null;
  }
);

// --- collections -----------------------------------------------------------

const collectionInclude = {
  listings: {
    where: PUBLIC_LISTING,
    include: listingInclude,
    orderBy: { name: "asc" },
  },
} satisfies Prisma.CollectionInclude;

type CollectionRow = Prisma.CollectionGetPayload<{ include: typeof collectionInclude }>;

function toCollection(row: CollectionRow): Collection {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    tools: row.listings.map(toListing),
    isFeatured: row.isFeatured,
    isPopular: row.isPopular,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getCollections(options: { featured?: boolean } = {}): Promise<Collection[]> {
  const rows = await prisma.collection.findMany({
    where: options.featured ? { isFeatured: true } : undefined,
    include: collectionInclude,
    orderBy: { createdAt: "asc" },
  });
  return rows.map(toCollection);
}

export const getCollectionBySlug = cache(async (slug: string): Promise<Collection | null> => {
  const row = await prisma.collection.findUnique({ where: { slug }, include: collectionInclude });
  return row ? toCollection(row) : null;
});

// --- blog ------------------------------------------------------------------

type BlogPostRow = Prisma.BlogPostGetPayload<object>;

function toBlogPost(row: BlogPostRow): BlogPost {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    coverImage: row.coverImage ?? "",
    author: row.authorName,
    publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
    readTime: row.readTime,
    tags: row.tags,
  };
}

export async function getBlogPosts(options: { limit?: number; exclude?: string } = {}): Promise<BlogPost[]> {
  const rows = await prisma.blogPost.findMany({
    where: { status: "PUBLISHED", ...(options.exclude ? { id: { not: options.exclude } } : {}) },
    orderBy: { publishedAt: "desc" },
    take: options.limit,
  });
  return rows.map(toBlogPost);
}

/**
 * A blog post by its URL name. Drafts are only returned when asked for
 * (admins previewing); everyone else gets null for them.
 */
export const getBlogPost = cache(
  async (slug: string, includeDrafts = false): Promise<(BlogPost & { isDraft: boolean }) | null> => {
    const row = await prisma.blogPost.findUnique({ where: { slug } });
    if (!row || (row.status !== "PUBLISHED" && !includeDrafts)) return null;
    return { ...toBlogPost(row), isDraft: row.status !== "PUBLISHED" };
  }
);

// --- stats -----------------------------------------------------------------

export async function getSiteStats(): Promise<SiteStats> {
  const [directories, listings, categories, collections] = await Promise.all([
    prisma.directory.count({ where: { status: "PUBLISHED" } }),
    prisma.listing.count({ where: PUBLIC_LISTING }),
    prisma.category.count({ where: { directory: { status: "PUBLISHED" } } }),
    prisma.collection.count(),
  ]);
  return { directories, listings, categories, collections };
}
