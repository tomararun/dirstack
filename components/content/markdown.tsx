import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

// Raw HTML in the source is not rendered, and react-markdown drops unsafe
// link protocols such as javascript:, so admin-written Markdown can't inject
// scripts into the page.
const components: Components = {
  a({ href = "", children }) {
    if (href.startsWith("/") && !href.startsWith("//")) return <Link href={href}>{children}</Link>;
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  },
  img({ src = "", alt = "" }) {
    if (typeof src !== "string" || !/^https:\/\//i.test(src)) return null;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} loading="lazy" className="rounded-xl" />;
  },
  // The page already has the title as its only h1.
  h1({ children }) {
    return <h2>{children}</h2>;
  },
};

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div
      className={cn(
        "prose prose-zinc max-w-none dark:prose-invert prose-headings:scroll-mt-24 prose-a:text-primary prose-img:mx-auto",
        className
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
