"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireUser } from "@/lib/auth/session";
import type { FormState } from "@/lib/auth/actions";
import { loadDirectoryContext, parseListing } from "@/lib/admin/listing-input";
import { lines, text } from "@/lib/admin/validation";
import { noticeEmail, sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/site";
import { generateSlug } from "@/lib/utils";

/** Per person, per rolling 24 hours. */
const DAILY_LIMIT = 5;

/** "https://www.Example.com/path/" and "http://example.com/path" count as the same site. */
function normaliseUrl(url: string): string {
  try {
    const u = new URL(url);
    return `${u.hostname.replace(/^www\./, "").toLowerCase()}${u.pathname.replace(/\/+$/, "")}`;
  } catch {
    return url.trim().toLowerCase();
  }
}

async function uniqueSlug(directoryId: string, base: string): Promise<string> {
  const root = base || "listing";
  const taken = new Set(
    (
      await prisma.listing.findMany({
        where: { directoryId, slug: { startsWith: root } },
        select: { slug: true },
      })
    ).map((l) => l.slug)
  );
  if (!taken.has(root)) return root;
  for (let n = 2; ; n++) if (!taken.has(`${root}-${n}`)) return `${root}-${n}`;
}

export async function submitListing(_prev: FormState, formData: FormData): Promise<FormState> {
  const sessionUser = await requireUser("/submit");
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: sessionUser.id },
    select: { id: true, email: true, name: true, emailVerified: true },
  });
  if (!user.emailVerified) {
    return { error: "Confirm your email address before submitting. Check your inbox for the link." };
  }

  const recent = await prisma.listing.count({
    where: { submittedById: user.id, createdAt: { gt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
  });
  if (recent >= DAILY_LIMIT) {
    return { error: `You can submit up to ${DAILY_LIMIT} listings a day. Please try again tomorrow.` };
  }

  const directory = await prisma.directory.findFirst({
    where: { slug: text(formData, "directory"), status: "PUBLISHED" },
  });
  if (!directory) return { fieldErrors: { directory: "Choose a directory." } };
  const ctx = (await loadDirectoryContext(prisma, { id: directory.id }))!;

  const attributes: Record<string, string> = {};
  for (const field of ctx.fields) attributes[field.key] = text(formData, `field_${field.key}`);

  const name = text(formData, "name");
  const result = parseListing(
    {
      name,
      slug: await uniqueSlug(directory.id, generateSlug(name).slice(0, 70)),
      description: text(formData, "tagline"),
      longDescription: text(formData, "description"),
      websiteUrl: text(formData, "website"),
      logo: "",
      screenshots: [],
      primaryCategoryId: text(formData, "category"),
      categoryIds: [],
      tags: [],
      pricing: text(formData, "pricing"),
      pricingDetails: null,
      features: lines(formData.get("features")).slice(0, 10),
      faq: null,
      attributes,
      isFeatured: false,
      isTrending: false,
      status: "PENDING",
      rejectionReason: "",
    },
    ctx
  );
  if (!result.ok) {
    const fieldErrors: Record<string, string> = {};
    const rename: Record<string, string> = {
      description: "tagline",
      longDescription: "description",
      websiteUrl: "website",
      primaryCategoryId: "category",
    };
    for (const [key, message] of Object.entries(result.fieldErrors)) {
      const target = rename[key] ?? (key.startsWith("attributes.") ? `field_${key.slice(11)}` : key);
      fieldErrors[target] ??= message;
    }
    return { fieldErrors, error: "Some fields need attention. Check the messages below." };
  }

  const site = normaliseUrl(result.data.websiteUrl);
  const sameSite = await prisma.listing.findMany({
    where: { directoryId: directory.id, status: { in: ["PUBLISHED", "PENDING"] } },
    select: { websiteUrl: true },
  });
  if (sameSite.some((l) => normaliseUrl(l.websiteUrl) === site)) {
    return {
      fieldErrors: { website: `This website is already listed in ${directory.name} or waiting for review.` },
    };
  }

  const { categoryIds, ...data } = result.data;
  const listing = await prisma.listing.create({
    data: {
      ...data,
      directoryId: directory.id,
      submittedById: user.id,
      contactEmail: user.email,
      categories: { connect: categoryIds.map((id) => ({ id })) },
    },
  });

  // Emails are best-effort: a delivery problem must not lose the submission.
  try {
    await sendEmail(
      noticeEmail({
        to: user.email,
        subject: `We received "${listing.name}"`,
        heading: "Thanks for your submission",
        body: `"${listing.name}" is waiting for review for ${directory.name}. We'll email you when it's been looked at, and you can follow it on your dashboard.`,
        action: { label: "See my submissions", url: `${siteUrl}/dashboard?tab=submissions` },
      })
    );
    const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { email: true } });
    for (const admin of admins) {
      await sendEmail(
        noticeEmail({
          to: admin.email,
          subject: `New submission: ${listing.name}`,
          heading: "New submission to review",
          body: `${user.name || user.email} submitted "${listing.name}" to ${directory.name}.\n\n${listing.websiteUrl}`,
          action: { label: "Review submissions", url: `${siteUrl}/admin/submissions` },
        })
      );
    }
  } catch (error) {
    console.error("[submit] notification email failed:", error);
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin", "layout");
  return {
    success: `Thanks! "${listing.name}" has been sent for review. We'll email you at ${user.email} when it's been looked at.`,
  };
}
