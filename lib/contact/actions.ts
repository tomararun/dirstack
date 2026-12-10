"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import type { FormState } from "@/lib/auth/actions";
import { noticeEmail, sendEmail } from "@/lib/email";
import { operator, siteName } from "@/lib/site";
import { CONTACT_TOPICS } from "./topics";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80, "Use at most 80 characters."),
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email address."),
  topic: z.enum(CONTACT_TOPICS, { errorMap: () => ({ message: "Choose a topic." }) }),
  message: z
    .string()
    .trim()
    .min(10, "Write a little more (at least 10 characters).")
    .max(5000, "Keep it under 5,000 characters."),
});

export async function sendContactMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const sent = { success: "Thanks, your message has been sent. We'll reply by email." };
  // Hidden field that people never see; bots that fill every field do.
  if (String(formData.get("website") ?? "") !== "") return sent;

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    topic: formData.get("topic"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors };
  }
  const { name, email, topic, message } = parsed.data;

  // To the public contact address if there is one, otherwise to every admin.
  const recipients = operator.email
    ? [operator.email]
    : (await prisma.user.findMany({ where: { role: "ADMIN" }, select: { email: true } })).map((u) => u.email);
  if (recipients.length === 0) {
    console.error("[contact] No NEXT_PUBLIC_CONTACT_EMAIL and no admins: message not delivered.");
    return { error: "Sorry, messages can't be delivered right now. Please try again later." };
  }

  try {
    for (const to of recipients) {
      await sendEmail({
        ...noticeEmail({
          to,
          subject: `[${siteName} contact] ${topic} from ${name}`,
          heading: topic,
          body: `From: ${name} <${email}>\n\n${message}\n\nReply to this email to answer them.`,
        }),
        replyTo: email,
      });
    }
  } catch (error) {
    console.error("[contact] sending failed:", error);
    return { error: "Sorry, your message couldn't be sent. Please try again later." };
  }
  return sent;
}
