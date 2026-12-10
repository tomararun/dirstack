import Link from "next/link";
import Image from "next/image";
import { BlogPost } from "@/types";
import { cn, formatDate } from "@/lib/utils";
import { Clock, Newspaper } from "lucide-react";

interface BlogCardProps {
  post: BlogPost;
  variant?: "default" | "featured";
  className?: string;
}

/** The cover image, or a plain tinted panel for posts without one. */
function Cover({ post }: { post: BlogPost }) {
  if (!post.coverImage) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-primary/25">
        <Newspaper className="h-10 w-10 text-primary/50" aria-hidden />
      </div>
    );
  }
  return (
    <Image
      src={post.coverImage}
      alt=""
      fill
      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      className="object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
}

function Meta({ post }: { post: BlogPost }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      {post.tags[0] && (
        <span className="text-xs font-medium text-primary bg-primary/10 px-2.5 py-1 rounded-full">
          {post.tags[0]}
        </span>
      )}
      <span className="text-xs text-muted-foreground">{formatDate(post.publishedAt)}</span>
    </div>
  );
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function BlogCard({ post, variant = "default", className }: BlogCardProps) {
  if (variant === "featured") {
    return (
      <Link
        href={`/blog/${post.slug}`}
        className={cn(
          "group relative flex flex-col md:flex-row gap-6 overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:shadow-lg",
          className
        )}
      >
        <div className="relative h-48 md:h-auto md:w-2/5 overflow-hidden">
          <Cover post={post} />
        </div>
        <div className="flex flex-col justify-center p-6 md:p-8 md:w-3/5">
          <Meta post={post} />
          <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors line-clamp-2">
            {post.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{post.excerpt}</p>
          <div className="flex items-center justify-between">
            {post.author ? (
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                  {initials(post.author)}
                </div>
                <span className="text-sm font-medium">{post.author}</span>
              </div>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime} min read
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/blog/${post.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5",
        className
      )}
    >
      <div className="relative h-48 overflow-hidden">
        <Cover post={post} />
      </div>
      <div className="flex flex-col flex-1 p-5">
        <Meta post={post} />
        <h3 className="font-semibold text-base mb-2 group-hover:text-primary transition-colors line-clamp-2">
          {post.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{post.excerpt}</p>
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <span className="text-xs text-muted-foreground">{post.author ? `By ${post.author}` : ""}</span>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {post.readTime} min
          </div>
        </div>
      </div>
    </Link>
  );
}
