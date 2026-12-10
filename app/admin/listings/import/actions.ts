"use server";

import Papa from "papaparse";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import type { FormState } from "@/lib/auth/actions";
import { checked, text } from "@/lib/admin/validation";
import { loadDirectoryContext, parseListing } from "@/lib/admin/listing-input";
import { CSV_COLUMNS, csvColumnsFor, splitPipe, yes } from "@/lib/admin/csv";
import { generateSlug } from "@/lib/utils";

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_ROWS = 2000;

export interface ImportReport {
  directoryName: string;
  created: number;
  skipped: { row: number; name: string; reason: string }[];
  failed: { row: number; name: string; reason: string }[];
  createdCategories: string[];
  ignoredColumns: string[];
}

export interface ImportState extends FormState {
  report?: ImportReport;
}

export async function importListings(_prev: ImportState, formData: FormData): Promise<ImportState> {
  await requireAdmin();

  const ctx = await loadDirectoryContext(prisma, { slug: text(formData, "directory") });
  if (!ctx) return { fieldErrors: { directory: "Choose a directory." } };
  const directory = await prisma.directory.findUniqueOrThrow({ where: { id: ctx.id }, select: { name: true } });

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { fieldErrors: { file: "Choose a CSV file." } };
  if (file.size > MAX_BYTES) return { fieldErrors: { file: "The file is larger than 5 MB. Split it into smaller files." } };

  const content = (await file.text()).replace(/^﻿/, "");
  const parsed = Papa.parse<Record<string, string>>(content, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim().toLowerCase().replace(/\s+/g, "_"),
  });

  const headers = parsed.meta.fields ?? [];
  const missing = CSV_COLUMNS.filter((c) => c.required && !headers.includes(c.key)).map((c) => c.key);
  if (missing.length > 0) {
    return { error: `The file is missing these columns: ${missing.join(", ")}. Download the template to see the expected columns.` };
  }
  if (parsed.data.length === 0) return { error: "The file has no rows under the header." };
  if (parsed.data.length > MAX_ROWS) {
    return { error: `The file has ${parsed.data.length} rows; the limit is ${MAX_ROWS} per import. Split it into smaller files.` };
  }

  const known = new Set(csvColumnsFor(ctx.fields));
  const ignoredColumns = headers.filter((h) => h && !known.has(h));
  const publish = checked(formData, "publish");
  const createCategories = checked(formData, "createCategories");

  // Rows Papa Parse could not split cleanly (e.g. a stray quote).
  const brokenRows = new Map<number, string>();
  for (const error of parsed.errors) {
    if (typeof error.row === "number") brokenRows.set(error.row, error.message);
  }

  const categoryByKey = new Map<string, string>();
  for (const c of ctx.categories) {
    categoryByKey.set(c.slug, c.id);
    categoryByKey.set(c.name.toLowerCase(), c.id);
  }
  const createdCategories: string[] = [];

  async function resolveCategory(value: string): Promise<string | { error: string }> {
    const key = value.trim();
    const found = categoryByKey.get(key.toLowerCase());
    if (found) return found;
    if (!createCategories) return { error: `Unknown category "${key}".` };
    const slug = generateSlug(key);
    if (!slug) return { error: `"${key}" can't be used as a category name.` };
    const existing = categoryByKey.get(slug);
    if (existing) return existing;
    const last = await prisma.category.aggregate({ where: { directoryId: ctx!.id }, _max: { sortOrder: true } });
    const category = await prisma.category.create({
      data: { directoryId: ctx!.id, name: key, slug, sortOrder: (last._max.sortOrder ?? -1) + 1 },
    });
    categoryByKey.set(slug, category.id);
    categoryByKey.set(key.toLowerCase(), category.id);
    ctx!.categories.push({ id: category.id, slug, name: key });
    createdCategories.push(key);
    return category.id;
  }

  const existingSlugs = new Set(
    (await prisma.listing.findMany({ where: { directoryId: ctx.id }, select: { slug: true } })).map((l) => l.slug)
  );

  const report: ImportReport = {
    directoryName: directory.name,
    created: 0,
    skipped: [],
    failed: [],
    createdCategories,
    ignoredColumns,
  };

  for (let index = 0; index < parsed.data.length; index++) {
    const row = parsed.data[index];
    const rowNumber = index + 2; // the header is row 1
    const name = (row.name ?? "").trim() || "(no name)";

    if (brokenRows.has(index)) {
      report.failed.push({ row: rowNumber, name, reason: `Could not read this row: ${brokenRows.get(index)}` });
      continue;
    }

    const categoryErrors: string[] = [];
    let primaryCategoryId = "";
    if (row.category?.trim()) {
      const resolved = await resolveCategory(row.category);
      if (typeof resolved === "string") primaryCategoryId = resolved;
      else categoryErrors.push(resolved.error);
    }
    const categoryIds: string[] = [];
    for (const value of splitPipe(row.categories)) {
      const resolved = await resolveCategory(value);
      if (typeof resolved === "string") categoryIds.push(resolved);
      else categoryErrors.push(resolved.error);
    }
    if (categoryErrors.length) {
      report.failed.push({ row: rowNumber, name, reason: categoryErrors.join(" ") });
      continue;
    }

    const attributes: Record<string, string> = {};
    for (const field of ctx.fields) attributes[field.key] = row[field.key] ?? "";

    const result = parseListing(
      {
        name: row.name ?? "",
        slug: row.slug ?? "",
        description: row.description ?? "",
        longDescription: row.long_description ?? "",
        websiteUrl: row.website_url ?? "",
        logo: row.logo ?? "",
        screenshots: splitPipe(row.screenshots),
        primaryCategoryId,
        categoryIds,
        tags: splitPipe(row.tags),
        pricing: (row.pricing ?? "").trim().toLowerCase(),
        pricingDetails: null,
        features: splitPipe(row.features),
        faq: null,
        attributes,
        isFeatured: yes(row.featured),
        isTrending: yes(row.trending),
        status: publish ? "PUBLISHED" : "PENDING",
        rejectionReason: "",
      },
      ctx
    );

    if (!result.ok) {
      const reasons = Object.entries(result.fieldErrors)
        .slice(0, 3)
        .map(([field, message]) => `${field.replace(/^attributes\./, "")}: ${message}`);
      report.failed.push({ row: rowNumber, name, reason: reasons.join(" · ") });
      continue;
    }

    const { categoryIds: ids, ...data } = result.data;
    if (existingSlugs.has(data.slug)) {
      report.skipped.push({ row: rowNumber, name, reason: `A listing with the URL name "${data.slug}" already exists.` });
      continue;
    }

    try {
      await prisma.listing.create({
        data: {
          ...data,
          directoryId: ctx.id,
          publishedAt: data.status === "PUBLISHED" ? new Date() : null,
          categories: { connect: ids.map((id) => ({ id })) },
        },
      });
      existingSlugs.add(data.slug);
      report.created++;
    } catch (error) {
      console.error(`[import] row ${rowNumber} failed:`, error);
      report.failed.push({ row: rowNumber, name, reason: "Could not be saved." });
    }
  }

  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  return { report };
}
