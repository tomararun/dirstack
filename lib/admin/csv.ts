import type { DirectoryField } from "@/types";

/** Standard columns, in template order. Custom field keys follow them. */
export const CSV_COLUMNS: { key: string; required?: boolean; help: string; example: string }[] = [
  { key: "name", required: true, help: "Name.", example: "Example Tool" },
  { key: "slug", help: "URL name. Made from the name if empty.", example: "" },
  { key: "description", required: true, help: "Short description, up to 300 characters.", example: "Writes first drafts of blog posts." },
  { key: "long_description", help: "Full description for the listing page.", example: "" },
  { key: "website_url", required: true, help: "Full link, starting with https://", example: "https://example.com" },
  { key: "logo", help: "https link to a square image.", example: "" },
  { key: "screenshots", help: "https image links, separated by |", example: "" },
  { key: "category", help: "Main category: its URL name or its name.", example: "" },
  { key: "categories", help: "More categories, separated by |", example: "" },
  { key: "tags", help: "Separated by |", example: "writing|seo" },
  { key: "pricing", help: "free, freemium or paid (directories with pricing only).", example: "freemium" },
  { key: "features", help: "Highlights, separated by |", example: "Fast|Free plan" },
  { key: "featured", help: "yes or no.", example: "no" },
  { key: "trending", help: "yes or no.", example: "no" },
];

export function csvColumnsFor(fields: DirectoryField[]): string[] {
  return [...CSV_COLUMNS.map((c) => c.key), ...fields.map((f) => f.key)];
}

function escapeCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function toCsv(rows: string[][]): string {
  return rows.map((row) => row.map(escapeCell).join(",")).join("\r\n") + "\r\n";
}

export function splitPipe(value: string | undefined): string[] {
  return (value ?? "")
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function yes(value: string | undefined): boolean {
  return ["yes", "y", "true", "1", "x"].includes((value ?? "").trim().toLowerCase());
}
