"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import type { FormState } from "@/lib/auth/actions";
import { text } from "@/lib/admin/validation";
import { noticeEmail, sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/site";

async function loadPending(id: string) {
  return prisma.listing.findFirst({
    where: { id, status: "PENDING" },
    include: { directory: true, submittedBy: { select: { email: true } } },
  });
}

function touch() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function approveSubmission(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const listing = await loadPending(text(formData, "id"));
  if (!listing) return { error: "Already reviewed, or no longer exists." };

  await prisma.listing.update({
    where: { id: listing.id },
    data: { status: "PUBLISHED", publishedAt: listing.publishedAt ?? new Date(), rejectionReason: null },
  });

  const to = listing.submittedBy?.email ?? listing.contactEmail;
  if (to) {
    const live = listing.directory.status === "PUBLISHED";
    await sendEmail(
      noticeEmail({
        to,
        subject: `"${listing.name}" is now listed`,
        heading: "Your submission was approved",
        body: `"${listing.name}" has been approved for ${listing.directory.name}.${live ? " It's live now." : ""} Thanks for contributing!`,
        action: live
          ? { label: "See it on the site", url: `${siteUrl}/${listing.directory.slug}/${listing.slug}` }
          : undefined,
      })
    ).catch((error) => console.error("[review] approval email failed:", error));
  }

  touch();
  return {};
}

export async function rejectSubmission(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const reason = z
    .string()
    .trim()
    .min(1, "Give a short reason; the submitter will see it.")
    .max(500, "Keep the reason under 500 characters.")
    .safeParse(text(formData, "reason"));
  if (!reason.success) return { error: reason.error.issues[0].message };

  const listing = await loadPending(text(formData, "id"));
  if (!listing) return { error: "Already reviewed, or no longer exists." };

  await prisma.listing.update({
    where: { id: listing.id },
    data: { status: "REJECTED", rejectionReason: reason.data },
  });

  const to = listing.submittedBy?.email ?? listing.contactEmail;
  if (to) {
    await sendEmail(
      noticeEmail({
        to,
        subject: `About your submission "${listing.name}"`,
        heading: "Your submission wasn't accepted",
        body: `Thanks for submitting "${listing.name}" to ${listing.directory.name}. We decided not to list it this time.\n\nReason: ${reason.data}`,
        action: { label: "See my submissions", url: `${siteUrl}/dashboard?tab=submissions` },
      })
    ).catch((error) => console.error("[review] rejection email failed:", error));
  }

  touch();
  return {};
}
