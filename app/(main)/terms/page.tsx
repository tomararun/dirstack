import type { Metadata } from "next";
import { LegalPage, contactLine } from "@/components/content/legal-page";
import { operator, siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The terms for using ${siteName}.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const contact = contactLine(operator.email);
  const governingLaw = operator.governingLaw
    ? `
## Governing law

These terms are governed by ${operator.governingLaw}, except where the law of the country you live in gives you protections that can't be overridden.
`
    : "";

  return (
    <LegalPage title="Terms of Service">
      {`
These terms apply to your use of ${siteName}, run by ${operator.name} ("we"). By using the site you agree to them. If you don't agree, please don't use it.

## The service

${siteName} is a set of directories of AI tools, newsletters, guides, courses, startups and other resources. We describe and link to products and websites run by other people. We try to keep listings accurate, but we don't own, run or endorse them, and we aren't responsible for them or for anything you agree with their owners. Check details such as features and prices on their own websites.

## Your account

- You need to be at least 16 to create an account.
- Give accurate information and keep your password safe. You're responsible for what happens under your account.
- You can delete your account at any time from your dashboard.

## What you post

When you submit a listing or write a review, you confirm that it's accurate as far as you know, that you have the right to share it, and that it doesn't break these terms or the law.

You keep ownership of what you post. You give us a free, worldwide, non-exclusive licence to display, edit for length or format, and share it as part of ${siteName}. The licence for a review ends when you delete it. Listings stay after they are published, even if you delete your account.

We review submissions and may refuse, edit or remove any listing or review at our discretion, for example if it's inaccurate, misleading, spam or abusive.

## Acceptable use

Don't:

- post anything unlawful, defamatory, hateful, sexually explicit or that infringes someone else's rights;
- write fake reviews, review products you're involved with, or manipulate ratings;
- send spam or submit the same thing repeatedly;
- scrape the site in bulk, overload it, or try to get around its security or limits;
- pretend to be someone else.

We may suspend or close accounts that break these rules.

## Paid plans

Some features are available on paid plans. The price, billing period and what's included are shown before you pay. Payments are processed by Stripe. Unless stated otherwise at checkout, plans renew automatically until you cancel; cancelling stops the next renewal, and you keep access until the end of the period you've paid for. This doesn't affect any refund rights you have under the law where you live.

## Our content

The site's design, text and code, apart from what users and listed products provide, belong to us. Product names and logos belong to their owners.

## Availability and liability

We provide ${siteName} "as is". We work to keep it running and accurate but can't promise it will always be available or error-free.

To the extent the law allows, we aren't liable for indirect or consequential losses, or for losses caused by third-party products or websites listed here. Nothing in these terms limits liability that can't be limited by law.
${governingLaw}
## Changes

We may update these terms. We'll change the date at the top, and tell account holders by email about significant changes before they apply. If you keep using the site afterwards, the new terms apply.

## Contact

Questions about these terms? ${contact}.
`}
    </LegalPage>
  );
}
