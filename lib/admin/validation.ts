import { z } from "zod";
import { RESERVED_SLUGS } from "@/lib/site";
import type { FormState } from "@/lib/auth/actions";

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter a URL name.")
  .max(80, "Use at most 80 characters.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.");

export const directorySlugSchema = slugSchema.refine(
  (slug) => !RESERVED_SLUGS.has(slug),
  "That URL name is used by another part of the site."
);

/** A link people click: http or https only, so `javascript:` and the like can't get in. */
export const webUrlSchema = z
  .string()
  .trim()
  .max(2000, "That link is too long.")
  .url("Enter a full link, starting with https://")
  .refine((value) => /^https?:\/\//i.test(value), "Links must start with http:// or https://");

/** An image shown on the site: https only (the image optimiser only fetches https). */
export const imageUrlSchema = z
  .string()
  .trim()
  .max(2000, "That link is too long.")
  .url("Enter a full image link, starting with https://")
  .refine((value) => /^https:\/\//i.test(value), "Image links must start with https://");

export const colorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a colour like #6366F1.");

/** Splits a textarea into trimmed, non-empty lines. */
export function lines(value: unknown): string[] {
  return String(value ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Splits "a, b | c" into trimmed, non-empty, de-duplicated items. */
export function list(value: unknown, separator: RegExp = /[,|]/): string[] {
  return Array.from(
    new Set(
      String(value ?? "")
        .split(separator)
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );
}

export function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function checked(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}

export function jsonField(formData: FormData, key: string): unknown {
  try {
    return JSON.parse(text(formData, key) || "null");
  } catch {
    return null;
  }
}

/** Turns zod issues into one message per field (the first one). */
export function toFieldErrors(error: z.ZodError): FormState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.map(String).join(".") : "form";
    fieldErrors[key] ??= issue.message;
  }
  return {
    fieldErrors,
    error: "Some fields need attention. Check the messages below.",
  };
}

export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}
