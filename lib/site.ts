export const siteName = "ToolVault";

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");

/** How long a listing carries the "New" badge after it is published. */
export const NEW_LISTING_DAYS = 30;

/**
 * Directories live at the top level of the URL space (/ai-tools), so a
 * directory may not take a slug that an app route already uses.
 */
export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "about",
  "blog",
  "categories",
  "collections",
  "contact",
  "cookies",
  "dashboard",
  "forgot-password",
  "login",
  "logout",
  "newsletter",
  "pricing",
  "privacy",
  "reset-password",
  "search",
  "signup",
  "submit",
  "terms",
  "tools",
  "verify-email",
  "robots.txt",
  "sitemap.xml",
  "favicon.ico",
]);
