import { cache } from "react";
import { redirect } from "next/navigation";
import type { Session } from "next-auth";
import { siteUrl } from "@/lib/site";
import { auth } from "./index";

/** The signed-in user for this request, or null. Cached per request. */
export const getSessionUser = cache(async (): Promise<Session["user"] | null> => {
  const session = await auth();
  return session?.user?.id ? session.user : null;
});

/** For server pages and actions: the signed-in user, or a redirect to login. */
export async function requireUser(callbackUrl = "/dashboard"): Promise<Session["user"]> {
  const user = await getSessionUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  return user;
}

/** For admin pages and actions. Non-admins are sent to their dashboard. */
export async function requireAdmin(): Promise<Session["user"]> {
  const user = await requireUser("/admin");
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}

/**
 * Keeps post-login redirects on this site. Accepts a path, or a full URL on
 * this site's own origin (returned as a path); anything else gets the fallback.
 */
export function safeCallbackUrl(value: unknown, fallback = "/dashboard"): string {
  if (typeof value !== "string" || value === "") return fallback;
  try {
    const base = new URL(siteUrl);
    const url = new URL(value, base);
    if (url.origin !== base.origin) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
