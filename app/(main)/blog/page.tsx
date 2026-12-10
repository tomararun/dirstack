import type { Metadata } from "next";
import { getBlogPosts } from "@/lib/db/queries";
import { BlogCard } from "@/components/cards/blog-card";

export const metadata: Metadata = {
  title: "Blog",
  description: "Insights, reviews, and guides.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await getBlogPosts();
  const [first, second, ...rest] = posts;
  const featured = [first, second].filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Blog</h1>
        <p className="text-muted-foreground">Insights, reviews, and guides</p>
      </div>

      {posts.length === 0 && (
        <p className="text-center text-muted-foreground py-20">No posts yet.</p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {featured.map((post) => (
          <BlogCard key={post.id} post={post} variant="featured" />
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {rest.map((post) => (
          <BlogCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
