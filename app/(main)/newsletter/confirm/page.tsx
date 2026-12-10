import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { confirmSubscription } from "@/lib/newsletter/actions";
import { TokenActionForm } from "@/components/forms/token-action-form";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Confirm subscription", robots: { index: false } };

// Opening the link only asks; the button confirms. Email scanners that open
// every link in a message therefore can't subscribe anyone.
export default async function ConfirmNewsletterPage({ searchParams }: { searchParams: { token?: string } }) {
  const token = searchParams.token ?? "";
  const subscriber = token ? await prisma.newsletterSubscriber.findUnique({ where: { token } }) : null;

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      {!subscriber || subscriber.status === "UNSUBSCRIBED" ? (
        <>
          <h1 className="text-2xl font-bold mb-2">This link is no longer valid</h1>
          <p className="text-muted-foreground mb-8">Sign up again from the homepage to get a new one.</p>
          <Link href="/">
            <Button>Back to the homepage</Button>
          </Link>
        </>
      ) : subscriber.status === "CONFIRMED" ? (
        <>
          <h1 className="text-2xl font-bold mb-2">You&apos;re subscribed</h1>
          <p className="text-muted-foreground mb-8">{subscriber.email} is already confirmed.</p>
          <Link href="/">
            <Button>Back to the homepage</Button>
          </Link>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-bold mb-2">Confirm your subscription</h1>
          <p className="text-muted-foreground mb-8">Send the newsletter to {subscriber.email}?</p>
          <TokenActionForm action={confirmSubscription} token={token} label="Yes, subscribe me" pendingText="Confirming..." />
        </>
      )}
    </div>
  );
}
