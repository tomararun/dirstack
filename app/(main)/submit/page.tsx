import type { Metadata } from "next";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { getCategories, getPublishedDirectories } from "@/lib/db/queries";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { SubmitForm } from "@/components/forms/submit-form";
import { VerifyEmailBanner } from "@/components/dashboard/account-forms";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Submit a Listing",
  description: "Suggest a tool, newsletter, guide, course or startup for one of our directories.",
  alternates: { canonical: "/submit" },
};

interface Props {
  searchParams: { directory?: string };
}

function Intro({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <PlusCircle className="h-5 w-5 text-primary" />
        </div>
        <h1 className="text-3xl font-bold">Submit a Listing</h1>
      </div>
      {children}
    </div>
  );
}

export default async function SubmitPage({ searchParams }: Props) {
  const sessionUser = await getSessionUser();
  const callbackUrl = searchParams.directory ? `/submit?directory=${searchParams.directory}` : "/submit";

  if (!sessionUser) {
    return (
      <Intro>
        <p className="text-muted-foreground mb-6">
          Know something that belongs in one of our directories? Log in or create a free account to submit
          it. Every submission is reviewed, and you can follow its progress on your dashboard.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={`/signup?callbackUrl=${encodeURIComponent(callbackUrl)}`}>
            <Button>Create an account</Button>
          </Link>
          <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}>
            <Button variant="outline">Log in</Button>
          </Link>
        </div>
      </Intro>
    );
  }

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: sessionUser.id },
    select: { email: true, emailVerified: true },
  });
  if (!user.emailVerified) {
    return (
      <Intro>
        <p className="text-muted-foreground mb-6">
          Please confirm your email address first, so we can let you know what happens to your submission.
        </p>
        <VerifyEmailBanner email={user.email} />
      </Intro>
    );
  }

  const [directories, categories] = await Promise.all([getPublishedDirectories(), getCategories()]);
  return (
    <SubmitForm
      directories={directories}
      categories={categories}
      initialDirectory={searchParams.directory}
      email={user.email}
    />
  );
}
