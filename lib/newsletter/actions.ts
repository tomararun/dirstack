"use server";

import { randomBytes } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import type { FormState } from "@/lib/auth/actions";
import { newsletterConfirmEmail, sendEmail } from "@/lib/email";

/** Don't send another confirmation to the same address within this window. */
const RESEND_AFTER_MS = 10 * 60 * 1000;

const emailSchema = z.string().trim().toLowerCase().min(1, "Enter your email.").max(254).email("Enter a valid email address.");

function newToken(): string {
  return randomBytes(24).toString("base64url");
}

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  // Hidden field that people never see; bots that fill every field do.
  if (String(formData.get("company") ?? "") !== "") {
    return { success: "Almost done: check your inbox to confirm." };
  }
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const email = parsed.data;

  const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
  const recentlySent =
    existing?.confirmSentAt && Date.now() - existing.confirmSentAt.getTime() < RESEND_AFTER_MS;

  // Already confirmed, or a confirmation went out minutes ago: send nothing,
  // and give the same answer, so the form reveals nothing about who's subscribed.
  if (existing?.status !== "CONFIRMED" && !recentlySent) {
    const token = newToken();
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      create: { email, token, status: "PENDING", confirmSentAt: new Date() },
      update: { token, status: "PENDING", confirmSentAt: new Date(), unsubscribedAt: null },
    });
    try {
      await sendEmail(newsletterConfirmEmail(email, token));
    } catch (error) {
      console.error("[newsletter] confirmation email failed:", error);
    }
  }

  return { success: "Almost done: check your inbox to confirm." };
}

export async function confirmSubscription(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const subscriber = token ? await prisma.newsletterSubscriber.findUnique({ where: { token } }) : null;
  if (!subscriber || subscriber.status === "UNSUBSCRIBED") {
    return { error: "This link is no longer valid. Sign up again from the homepage." };
  }
  if (subscriber.status === "PENDING") {
    await prisma.newsletterSubscriber.update({
      where: { id: subscriber.id },
      data: { status: "CONFIRMED", confirmedAt: new Date() },
    });
  }
  return { success: `You're subscribed. Thanks for confirming ${subscriber.email}.` };
}

export async function unsubscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const subscriber = token ? await prisma.newsletterSubscriber.findUnique({ where: { token } }) : null;
  if (!subscriber) return { error: "This link is no longer valid." };
  await prisma.newsletterSubscriber.update({
    where: { id: subscriber.id },
    data: { status: "UNSUBSCRIBED", unsubscribedAt: new Date() },
  });
  return { success: `${subscriber.email} won't receive the newsletter any more.` };
}
