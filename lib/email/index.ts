import { Resend } from "resend";
import { siteName, siteUrl } from "@/lib/site";

interface Email {
  to: string;
  subject: string;
  text: string;
  html: string;
  /** Where replies go, e.g. the visitor who used the contact form. */
  replyTo?: string;
}

let client: Resend | null = null;

/**
 * Sends through Resend when RESEND_API_KEY is set. Without it (local
 * development) the email is printed to the server log instead, so links can
 * be followed by hand.
 */
export async function sendEmail(email: Email): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      console.error(`[email] RESEND_API_KEY is not set; "${email.subject}" was not sent.`);
    } else {
      console.info(
        `\n[email] To: ${email.to}\n${email.replyTo ? `[email] Reply-To: ${email.replyTo}\n` : ""}[email] Subject: ${email.subject}\n${email.text}\n`
      );
    }
    return;
  }

  client ??= new Resend(apiKey);
  const { error } = await client.emails.send({
    from: process.env.EMAIL_FROM || `${siteName} <onboarding@resend.dev>`,
    to: email.to,
    subject: email.subject,
    text: email.text,
    html: email.html,
    ...(email.replyTo ? { replyTo: email.replyTo } : {}),
  });
  if (error) {
    // Logged, not thrown: callers must not reveal delivery problems (for
    // example whether an address has an account) to whoever submitted a form.
    console.error(`[email] Sending "${email.subject}" failed:`, error.message);
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layout(heading: string, body: string, action?: { label: string; url: string }, footer?: string): string {
  const paragraphs = body
    .split("\n\n")
    .map((p) => `<p style="margin:0 0 16px;line-height:1.5;color:#52525b">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
  const button = action
    ? `<a href="${escapeHtml(action.url)}" style="display:inline-block;margin-top:8px;background:#18181b;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600">${escapeHtml(action.label)}</a>
    <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#a1a1aa">If the button does not work, paste this link into your browser:<br>${escapeHtml(action.url)}</p>`
    : "";
  const foot = footer
    ? `<p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#a1a1aa">${footer}</p>`
    : "";
  return `<!doctype html>
<html><body style="margin:0;background:#f6f6f7;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#18181b">
  <div style="max-width:480px;margin:40px auto;background:#ffffff;border-radius:12px;padding:32px">
    <p style="margin:0 0 24px;font-weight:700;font-size:18px">${escapeHtml(siteName)}</p>
    <h1 style="margin:0 0 12px;font-size:20px">${escapeHtml(heading)}</h1>
    ${paragraphs}
    ${button}
    ${foot}
  </div>
</body></html>`;
}

/** A plain notification: heading, text (blank line = new paragraph), optional button. */
export function noticeEmail(options: {
  to: string;
  subject: string;
  heading: string;
  body: string;
  action?: { label: string; url: string };
}): Email {
  const { to, subject, heading, body, action } = options;
  return {
    to,
    subject,
    text: `${body}${action ? `\n\n${action.label}: ${action.url}` : ""}`,
    html: layout(heading, body, action),
  };
}

export function newsletterConfirmEmail(to: string, token: string): Email {
  const confirmUrl = `${siteUrl}/newsletter/confirm?token=${encodeURIComponent(token)}`;
  const unsubscribeUrl = `${siteUrl}/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;
  const body = `Please confirm that you want the ${siteName} newsletter at this address. If you didn't sign up, ignore this email and you won't hear from us.`;
  return {
    to,
    subject: `Confirm your ${siteName} newsletter subscription`,
    text: `${body}\n\nConfirm: ${confirmUrl}`,
    html: layout("Confirm your subscription", body, { label: "Confirm subscription", url: confirmUrl },
      `Not you? <a href="${escapeHtml(unsubscribeUrl)}" style="color:#a1a1aa">Remove this address</a>.`),
  };
}

export function verificationEmail(to: string, token: string): Email {
  const url = `${siteUrl}/verify-email?token=${encodeURIComponent(token)}`;
  const body = `Confirm that this is your email address. The link works for 24 hours.`;
  return {
    to,
    subject: `Confirm your email for ${siteName}`,
    text: `${body}\n\n${url}\n\nIf you did not create an account, you can ignore this email.`,
    html: layout("Confirm your email", body, { label: "Confirm email", url }),
  };
}

export function passwordResetEmail(to: string, token: string): Email {
  const url = `${siteUrl}/reset-password?token=${encodeURIComponent(token)}`;
  const body = `Someone asked to reset the password for this account. The link works for one hour. If it was not you, ignore this email and your password stays the same.`;
  return {
    to,
    subject: `Reset your ${siteName} password`,
    text: `${body}\n\n${url}`,
    html: layout("Reset your password", body, { label: "Choose a new password", url }),
  };
}
