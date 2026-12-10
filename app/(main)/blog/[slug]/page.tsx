import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Clock } from "lucide-react";
import { getBlogPost, getBlogPosts } from "@/lib/db/queries";
import { getSessionUser } from "@/lib/auth/session";
import { Markdown } from "@/components/content/markdown";
import { BlogCard } from "@/components/cards/blog-card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { siteName, siteUrl } from "@/lib/site";

interface Props {
  params: { slug: string };
}

async function loadPost(slug: string) {
  const viewer = await getSessionUser();
  return getBlogPost(slug, viewer?.role === "ADMIN");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await loadPost(params.slug);
  // notFound() here (before streaming starts) is what makes the response a real 404.
  if (!post) notFound();
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    robots: post.isDraft ? { index: false } : undefined,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await loadPost(params.slug);
  if (!post) notFound();
  const more = post.isDraft ? [] : await getBlogPosts({ limit: 3, exclude: post.id });

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    url: `${siteUrl}/blog/${post.slug}`,
    ...(post.coverImage ? { image: post.coverImage } : {}),
    ...(post.author ? { author: { "@type": "Person", name: post.author } } : {}),
    publisher: { "@type": "Organization", name: siteName },
  };

  return (
    <>
      {!post.isDraft && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
      )}
      <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
        {post.isDraft && (
          <div role="status" className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm">
            Draft preview: only admins can see this page until the post is published.
          </div>
        )}
        <Link href="/blog" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" />
          Blog
        </Link>

        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{post.title}</h1>
          {post.excerpt && <p className="mt-3 text-lg text-muted-foreground">{post.excerpt}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {post.author && <span className="font-medium text-foreground">{post.author}</span>}
            {!post.isDraft && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>}
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime} min read
            </span>
          </div>
          {post.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </header>

        {post.coverImage && (
          <div className="relative mb-10 aspect-[2/1] overflow-hidden rounded-2xl bg-muted">
            <Image src={post.coverImage} alt="" fill priority className="object-cover" sizes="(min-width: 768px) 768px, 100vw" />
          </div>
        )}

        <Markdown>{post.content}</Markdown>
      </article>

      {more.length > 0 && (
        <section className="border-t border-border bg-muted/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
            <h2 className="mb-6 text-xl font-bold">More from the blog</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((p) => (
                <BlogCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
