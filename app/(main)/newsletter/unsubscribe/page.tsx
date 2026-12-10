import type { Metadata } from "next";
import { prisma } from "@/lib/db/prisma";
import { TokenActionForm } from "@/components/forms/token-action-form";
import { unsubscribe } from "@/lib/newsletter/actions";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

// Opening the link only asks; the button does it. Email scanners that open
// every link in a message therefore can't unsubscribe anyone.
export default async function UnsubscribePage({ searchParams }: { searchParams: { token?: string } }) {
  const token = searchParams.token ?? "";
  const subscriber = token ? await prisma.newsletterSubscriber.findUnique({ where: { token } }) : null;

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      {!subscriber ? (
        <>
          <h1 className="text-2xl font-bold mb-2">This link is no longer valid</h1>
          <p className="text-muted-foreground">If you keep getting emails, reply to one and we&apos;ll remove you.</p>
        </>
      ) : subscriber.status === "UNSUBSCRIBED" ? (
        <>
          <h1 className="text-2xl font-bold mb-2">You&apos;re unsubscribed</h1>
          <p className="text-muted-foreground">{subscriber.email} won&apos;t receive the newsletter.</p>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-bold mb-2">Unsubscribe</h1>
          <p className="text-muted-foreground mb-8">Stop sending the newsletter to {subscriber.email}?</p>
          <TokenActionForm action={unsubscribe} token={token} label="Unsubscribe" pendingText="Unsubscribing..." />
        </>
      )}
    </div>
  );
}
