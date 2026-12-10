// Plain, serializable shapes passed from server queries to components.
// The database models live in prisma/schema.prisma; lib/db/queries.ts maps
// rows into these.

export type PricingType = "free" | "freemium" | "paid";

export type DirectoryStatus = "draft" | "published" | "archived";

export interface DirectoryField {
  key: string;
  label: string;
  type: "text" | "number" | "url" | "select";
  options?: string[];
}

/** The parts of a directory that listings and categories carry around. */
export interface DirectoryRef {
  slug: string;
  name: string;
  itemSingular: string;
  itemPlural: string;
  showPricing: boolean;
}

export interface Directory extends DirectoryRef {
  id: string;
  tagline: string;
  description: string;
  icon: string;
  color: string;
  schemaType: string;
  fields: DirectoryField[];
  status: DirectoryStatus;
  listingCount: number;
}

export interface CategoryRef {
  id: string;
  name: string;
  slug: string;
}

export interface Category extends CategoryRef {
  description: string;
  icon: string;
  color: string;
  toolCount: number;
  directory: DirectoryRef;
}

export interface ListingAttribute {
  key: string;
  label: string;
  value: string;
  type: DirectoryField["type"];
}

export interface Listing {
  id: string;
  name: string;
  slug: string;
  description: string;
  longDescription?: string;
  logo: string | null;
  screenshots: string[];
  websiteUrl: string;
  directory: DirectoryRef;
  category: CategoryRef | null;
  categories: CategoryRef[];
  tags: string[];
  pricing: PricingType | null;
  pricingDetails?: PricingDetails;
  rating: number;
  reviewCount: number;
  features: string[];
  attributes: ListingAttribute[];
  isFeatured: boolean;
  isTrending: boolean;
  isNew: boolean;
  bookmarks: number;
  createdAt: string;
  updatedAt: string;
  faq?: FAQ[];
}

/** Older name, still used by the card components. */
export type Tool = Listing;

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  tools: Listing[];
  isFeatured: boolean;
  isPopular: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  toolId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title: string;
  content: string;
  createdAt: string;
  helpful: number;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface PricingDetails {
  free?: {
    description: string;
    features: string[];
  };
  starter?: {
    price: number;
    period: string;
    description: string;
    features: string[];
  };
  pro?: {
    price: number;
    period: string;
    description: string;
    features: string[];
  };
  enterprise?: {
    price: string;
    description: string;
    features: string[];
  };
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: string;
  publishedAt: string;
  readTime: number;
  tags: string[];
}

export interface SiteStats {
  directories: number;
  listings: number;
  categories: number;
  collections: number;
}
