import { Markdown } from "./markdown";
import { LEGAL_UPDATED } from "@/lib/site";

export function LegalPage({ title, children }: { title: string; children: string }) {
  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
      <header className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated {LEGAL_UPDATED}</p>
      </header>
      <Markdown>{children}</Markdown>
    </article>
  );
}

/** "email us at x" when a contact address is set, otherwise the contact form. */
export function contactLine(email: string): string {
  return email ? `email us at [${email}](mailto:${email}) or use our [contact form](/contact)` : "use our [contact form](/contact)";
}
