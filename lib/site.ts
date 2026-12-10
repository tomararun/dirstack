export const siteName = "ToolVault";

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");

/**
 * Who runs the site, for the legal pages and contact details. All optional;
 * set them in the environment (see .env.local.example).
 */
export const operator = {
  /** Legal name of the person or company running the site. */
  name: process.env.NEXT_PUBLIC_OPERATOR_NAME || siteName,
  /** Public contact address shown on Contact / Privacy / Terms. */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  /** e.g. "the laws of England and Wales". The Terms leave the clause out until set. */
  governingLaw: process.env.NEXT_PUBLIC_GOVERNING_LAW || "",
};

/** Social profiles; only the ones that are set appear in the footer. */
export const socialLinks = [
  { name: "X (Twitter)", href: process.env.NEXT_PUBLIC_SOCIAL_X },
  { name: "GitHub", href: process.env.NEXT_PUBLIC_SOCIAL_GITHUB },
  { name: "LinkedIn", href: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN },
].filter((link): link is { name: string; href: string } => Boolean(link.href));

/** Shown on the legal pages. Update when their content changes. */
export const LEGAL_UPDATED = "December 11, 2026";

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
