import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { getSessionUser } from "@/lib/auth/session";
import { operator, siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with the ${siteName} team.`,
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const user = await getSessionUser();

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Mail className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Contact us</h1>
        </div>
        <p className="text-muted-foreground">
          Questions, corrections or ideas: send us a message and we&apos;ll reply by email.
          {operator.email && (
            <>
              {" "}
              You can also write to{" "}
              <a href={`mailto:${operator.email}`} className="font-medium text-primary hover:underline">
                {operator.email}
              </a>
              .
            </>
          )}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          Want something added to a directory? Use the{" "}
          <Link href="/submit" className="font-medium text-primary hover:underline">
            submission form
          </Link>{" "}
          instead, so it goes straight into review.
        </p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">
        <ContactForm defaultName={user?.name ?? undefined} defaultEmail={user?.email ?? undefined} />
      </div>
    </div>
  );
}
