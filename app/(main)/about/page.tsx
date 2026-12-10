import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, PlusCircle, Search } from "lucide-react";
import { getPublishedDirectories } from "@/lib/db/queries";
import { DynamicIcon } from "@/components/ui/dynamic-icon";
import { Button } from "@/components/ui/button";
import { siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `What ${siteName} is, how listings are chosen, and how to contribute.`,
  alternates: { canonical: "/about" },
};

const STEPS = [
  {
    icon: PlusCircle,
    title: "Anyone can suggest",
    text: "Makers and readers submit tools, newsletters, guides, courses and startups through the submission form.",
  },
  {
    icon: CheckCircle2,
    title: "Every listing is reviewed",
    text: "Nothing goes live automatically. We check each submission for accuracy and relevance, and reject duplicates and spam.",
  },
  {
    icon: Search,
    title: "Easy to compare",
    text: "Each directory has its own categories and details, so you can filter and compare like with like.",
  },
];

export default async function AboutPage() {
  const directories = await getPublishedDirectories();

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
      <header className="mx-auto mb-14 max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">About {siteName}</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {siteName} brings curated directories of AI tools and resources together in one place, so you can
          find what you need without trawling a dozen lists.
        </p>
      </header>

      <section className="mb-14 grid grid-cols-1 gap-5 md:grid-cols-3" aria-label="How it works">
        {STEPS.map((step) => (
          <div key={step.title} className="rounded-2xl border border-border bg-card p-6">
            <step.icon className="mb-4 h-6 w-6 text-primary" />
            <h2 className="mb-2 font-semibold">{step.title}</h2>
            <p className="text-sm text-muted-foreground">{step.text}</p>
          </div>
        ))}
      </section>

      {directories.length > 0 && (
        <section className="mb-14">
          <h2 className="mb-5 text-xl font-bold">The directories</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {directories.map((directory) => (
              <li key={directory.slug}>
                <Link
                  href={`/${directory.slug}`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${directory.color}15` }}
                  >
                    <DynamicIcon name={directory.icon} className="h-5 w-5" style={{ color: directory.color }} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium">{directory.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{directory.tagline}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-3xl bg-muted/50 p-8 text-center">
        <h2 className="text-xl font-bold">Know something that belongs here?</h2>
        <p className="mx-auto mt-2 max-w-lg text-muted-foreground">
          Submit it for review, or get in touch if you spot something out of date.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/submit">
            <Button className="gap-1.5">
              Submit a listing
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/contact">
            <Button variant="outline">Contact us</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
