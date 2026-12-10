import { z } from "zod";
import { Prisma, type ListingStatus, type Pricing } from "@prisma/client";
import { generateSlug } from "@/lib/utils";
import type { DirectoryField } from "@/types";
import { LISTING_STATUSES } from "./constants";
import { imageUrlSchema, slugSchema, webUrlSchema } from "./validation";

// One set of rules for listings, used by both the admin form and CSV import.

export interface DirectoryContext {
  id: string;
  slug: string;
  showPricing: boolean;
  fields: DirectoryField[];
  categories: { id: string; slug: string; name: string }[];
}

export interface RawListing {
  name: string;
  slug: string;
  description: string;
  longDescription: string;
  websiteUrl: string;
  logo: string;
  screenshots: string[];
  primaryCategoryId: string;
  categoryIds: string[];
  tags: string[];
  pricing: string;
  pricingDetails: unknown;
  features: string[];
  faq: unknown;
  attributes: Record<string, string>;
  isFeatured: boolean;
  isTrending: boolean;
  status: string;
  rejectionReason: string;
}

export interface ListingData {
  name: string;
  slug: string;
  description: string;
  longDescription: string | null;
  websiteUrl: string;
  logo: string | null;
  screenshots: string[];
  primaryCategoryId: string | null;
  categoryIds: string[];
  tags: string[];
  pricing: Pricing | null;
  pricingDetails: Prisma.InputJsonValue | typeof Prisma.DbNull;
  features: string[];
  faq: Prisma.InputJsonValue | typeof Prisma.DbNull;
  attributes: Prisma.InputJsonValue;
  isFeatured: boolean;
  isTrending: boolean;
  status: ListingStatus;
  rejectionReason: string | null;
}

const optionalImage = z.union([z.literal(""), imageUrlSchema]);
const tierFeatures = z.array(z.string().trim().min(1).max(120)).max(20, "Use at most 20 points per plan.");
const tierBase = { description: z.string().trim().max(200), features: tierFeatures };
const tierPrice = z
  .number({ invalid_type_error: "Enter a price for every paid plan you switch on." })
  .min(0)
  .max(1_000_000);

const pricingDetailsSchema = z
  .object({
    free: z.object(tierBase).optional(),
    starter: z.object({ ...tierBase, price: tierPrice, period: z.string().trim().min(1).max(20) }).optional(),
    pro: z.object({ ...tierBase, price: tierPrice, period: z.string().trim().min(1).max(20) }).optional(),
    enterprise: z
      .object({ ...tierBase, price: z.string().trim().min(1, "Enter a price for the Enterprise plan, e.g. Custom.").max(40) })
      .optional(),
  })
  .nullable();

const faqSchema = z
  .array(
    z.object({
      question: z.string().trim().min(1, "Every question needs text.").max(200),
      answer: z.string().trim().min(1, "Every question needs an answer.").max(2000),
    })
  )
  .max(20, "Use at most 20 questions.")
  .nullable();

function attributeSchema(field: DirectoryField) {
  switch (field.type) {
    case "number":
      return z
        .string()
        .trim()
        .refine((v) => v === "" || Number.isFinite(Number(v)), `${field.label} must be a number.`);
    case "url":
      return z.union([z.literal(""), webUrlSchema]);
    case "select":
      return z
        .string()
        .trim()
        .refine((v) => v === "" || (field.options ?? []).includes(v), `${field.label} must be one of: ${(field.options ?? []).join(", ")}.`);
    default:
      return z.string().trim().max(200, `${field.label} is too long.`);
  }
}

export function parseListing(
  raw: RawListing,
  ctx: DirectoryContext
): { ok: true; data: ListingData } | { ok: false; fieldErrors: Record<string, string> } {
  const categoryIds = new Set(ctx.categories.map((c) => c.id));
  const attributeShape: Record<string, z.ZodTypeAny> = {};
  for (const field of ctx.fields) attributeShape[field.key] = attributeSchema(field);

  const schema = z.object({
    name: z.string().trim().min(1, "Enter a name.").max(100),
    slug: slugSchema,
    description: z.string().trim().min(1, "Enter a short description.").max(300, "Keep the short description under 300 characters."),
    longDescription: z.string().trim().max(10_000),
    websiteUrl: webUrlSchema,
    logo: optionalImage,
    screenshots: z.array(imageUrlSchema).max(10, "Use at most 10 screenshots."),
    primaryCategoryId: z.string().refine((id) => id === "" || categoryIds.has(id), "Pick a category from this directory."),
    categoryIds: z.array(z.string()).refine((ids) => ids.every((id) => categoryIds.has(id)), "Unknown category."),
    tags: z.array(z.string().trim().toLowerCase().min(1).max(40)).max(20, "Use at most 20 tags."),
    pricing: ctx.showPricing
      ? z.enum(["", "free", "freemium", "paid"], { errorMap: () => ({ message: "Pricing must be free, freemium or paid." }) })
      : z.string(),
    pricingDetails: ctx.showPricing ? pricingDetailsSchema : z.unknown(),
    features: z.array(z.string().trim().min(1).max(200)).max(30, "Use at most 30 highlights."),
    faq: faqSchema,
    attributes: z.object(attributeShape),
    isFeatured: z.boolean(),
    isTrending: z.boolean(),
    status: z.enum(LISTING_STATUSES),
    rejectionReason: z.string().trim().max(500),
  });

  const parsed = schema.safeParse({
    ...raw,
    slug: raw.slug.trim() || generateSlug(raw.name),
    attributes: Object.fromEntries(ctx.fields.map((f) => [f.key, raw.attributes[f.key] ?? ""])),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.map(String).join(".") || "form";
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, fieldErrors };
  }

  const d = parsed.data;
  const attributes = Object.fromEntries(
    Object.entries(d.attributes as Record<string, string>).filter(([, value]) => value !== "")
  );
  const details = ctx.showPricing ? (d.pricingDetails as z.infer<typeof pricingDetailsSchema>) : null;
  const hasDetails = details && Object.values(details).some(Boolean);

  return {
    ok: true,
    data: {
      name: d.name,
      slug: d.slug,
      description: d.description,
      longDescription: d.longDescription || null,
      websiteUrl: d.websiteUrl,
      logo: d.logo || null,
      screenshots: d.screenshots,
      primaryCategoryId: d.primaryCategoryId || null,
      categoryIds: Array.from(new Set([d.primaryCategoryId, ...d.categoryIds].filter(Boolean))),
      tags: Array.from(new Set(d.tags)),
      pricing: ctx.showPricing && d.pricing ? (d.pricing.toUpperCase() as Pricing) : null,
      pricingDetails: hasDetails ? (details as Prisma.InputJsonValue) : Prisma.DbNull,
      features: d.features,
      faq: d.faq && d.faq.length > 0 ? (d.faq as Prisma.InputJsonValue) : Prisma.DbNull,
      attributes,
      isFeatured: d.isFeatured,
      isTrending: d.isTrending,
      status: d.status,
      rejectionReason: d.status === "REJECTED" ? d.rejectionReason || null : null,
    },
  };
}

/** Loads what parseListing needs to know about a directory. */
export async function loadDirectoryContext(
  prisma: Prisma.TransactionClient | import("@prisma/client").PrismaClient,
  where: { id: string } | { slug: string }
): Promise<DirectoryContext | null> {
  const directory = await prisma.directory.findUnique({
    where,
    include: { categories: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
  });
  if (!directory) return null;
  return {
    id: directory.id,
    slug: directory.slug,
    showPricing: directory.showPricing,
    fields: Array.isArray(directory.fields) ? (directory.fields as unknown as DirectoryField[]) : [],
    categories: directory.categories.map((c) => ({ id: c.id, slug: c.slug, name: c.name })),
  };
}
