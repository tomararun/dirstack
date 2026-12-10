import type { Metadata } from "next";
import { LegalPage, contactLine } from "@/components/content/legal-page";
import { operator, siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${siteName} collects, uses and protects your personal data.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const contact = contactLine(operator.email);
  return (
    <LegalPage title="Privacy Policy">
      {`
This policy explains what personal data ${operator.name} ("we") collects when you use ${siteName}, why, and what you can do about it. To ask anything about it, ${contact}.

## What we collect

**When you browse.** You can browse without an account. Our hosting provider keeps standard server logs (such as IP address, browser type and the pages requested) to run and secure the service.

**When you create an account.** Your name and email address, and your password, stored only as a one-way hash we cannot read. If you sign in with Google or GitHub, we receive your name, email address and profile picture from them. You can add a short bio.

**When you use your account.**

- Listings you **save** (bookmarks), visible only to you.
- **Reviews** you write, published with your name.
- **Listings you submit**, with your email address, so we can tell you whether they were accepted.

**When you subscribe to the newsletter.** Your email address and whether you confirmed or unsubscribed. You don't need an account for this.

**When you contact us.** Your name, email address and message, sent to us by email. We don't store contact messages on the site.

## Why we use it

- To run your account and the features you use: signing in, saved listings, reviews and submissions.
- To send you emails you asked for or need: confirming your address, resetting your password, news about your submissions, and the newsletter if you subscribed.
- To keep the service secure and prevent abuse.

We use your data because it is needed to provide the service you signed up for, because you agreed to it (the newsletter), or for our legitimate interest in running a secure, spam-free service. We don't sell your personal data and we don't show you third-party advertising based on it.

## Who else handles it

We use service providers to run ${siteName}: a hosting provider, a database provider, an email delivery provider and, for paid plans, a payment processor (Stripe). They process data only on our behalf and under their own privacy and security commitments. If you sign in with Google or GitHub, their own privacy policies apply to that sign-in. We may disclose data if the law requires it.

## How long we keep it

- Account data, saved listings and reviews: until you delete your account. Deleting it removes your profile, saved listings and reviews straight away. Listings you submitted stay on the site, without your name.
- Newsletter data: until you unsubscribe. We keep a record of the address and its unsubscribed status so we don't email you again.
- Email confirmation links expire after 24 hours, and password reset links after one hour.
- Server logs are kept by our hosting provider for a limited period.

## Your choices and rights

- **See and correct** your name and bio in your dashboard.
- **Delete your account** yourself from your dashboard, under Account.
- **Unsubscribe** from the newsletter with the link in any newsletter email.
- **Ask for a copy** of your data, or ask us to correct, restrict or erase it: ${contact}.

Depending on where you live (for example in the EU or UK), you may also have the right to object to some uses of your data and to complain to your local data protection authority.

## Cookies

We use only the cookies needed to keep you signed in and secure. See our [Cookie Policy](/cookies).

## Children

${siteName} is not meant for children under 16, and we don't knowingly collect their data.

## Changes

If we change this policy we'll update the date at the top, and tell account holders by email if the change is significant.
`}
    </LegalPage>
  );
}
