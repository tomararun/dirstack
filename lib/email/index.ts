import { Resend } from "resend";
import { siteName, siteUrl } from "@/lib/site";

interface Email {
  to: string;
  subject: string;
  text: string;
  html: string;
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
      console.info(`\n[email] To: ${email.to}\n[email] Subject: ${email.subject}\n${email.text}\n`);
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

function layout(heading: string, body: string, action: { label: string; url: string }): string {
  return `<!doctype html>
<html><body style="margin:0;background:#f6f6f7;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#18181b">
  <div style="max-width:480px;margin:40px auto;background:#ffffff;border-radius:12px;padding:32px">
    <p style="margin:0 0 24px;font-weight:700;font-size:18px">${escapeHtml(siteName)}</p>
    <h1 style="margin:0 0 12px;font-size:20px">${escapeHtml(heading)}</h1>
    <p style="margin:0 0 24px;line-height:1.5;color:#52525b">${escapeHtml(body)}</p>
    <a href="${escapeHtml(action.url)}" style="display:inline-block;background:#18181b;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600">${escapeHtml(action.label)}</a>
    <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#a1a1aa">If the button does not work, paste this link into your browser:<br>${escapeHtml(action.url)}</p>
  </div>
</body></html>`;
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
