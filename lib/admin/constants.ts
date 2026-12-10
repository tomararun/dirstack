/** schema.org types offered for a directory's listing pages. */
export const SCHEMA_TYPES = [
  "Thing",
  "SoftwareApplication",
  "Organization",
  "Article",
  "Course",
  "CreativeWork",
  "Product",
  "Event",
  "Service",
];

export const LISTING_STATUSES = ["PUBLISHED", "PENDING", "REJECTED", "ARCHIVED"] as const;

export const LISTING_STATUS_LABELS: Record<(typeof LISTING_STATUSES)[number], string> = {
  PUBLISHED: "Published",
  PENDING: "Waiting (not public)",
  REJECTED: "Rejected",
  ARCHIVED: "Archived (hidden)",
};

export const PAGE_SIZE = 25;
