import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, EmptyRow, StatusBadge, Table } from "@/components/admin/ui";
import { FormMessage } from "@/components/forms/form-fields";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Blog · Admin", robots: { index: false } };

export default async function AdminBlogPage({ searchParams }: { searchParams: { deleted?: string } }) {
  await requireAdmin();
  const posts = await prisma.blogPost.findMany({ orderBy: [{ updatedAt: "desc" }] });

  return (
    <>
      <AdminHeader
        title="Blog"
        description="Published posts appear on the blog. Drafts can be previewed by admins only."
        actions={
          <Link href="/admin/blog/new">
            <Button className="gap-1.5">
              <Plus className="h-4 w-4" />
              New post
            </Button>
          </Link>
        }
      />
      {searchParams.deleted && (
        <div className="mb-6">
          <FormMessage success="Post deleted." />
        </div>
      )}
      <Table
        head={
          <tr>
            <th className="px-4 py-3 font-medium">Post</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Published</th>
            <th className="px-4 py-3 font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        }
      >
        {posts.length === 0 && <EmptyRow colSpan={4}>No posts yet.</EmptyRow>}
        {posts.map((post) => (
          <tr key={post.id}>
            <td className="px-4 py-3">
              <Link href={`/admin/blog/${post.id}`} className="font-medium hover:text-primary">
                {post.title}
              </Link>
              <p className="text-xs text-muted-foreground">
                {post.authorName || "No author"} · {post.readTime} min read
              </p>
            </td>
            <td className="px-4 py-3">
              <StatusBadge status={post.status} />
            </td>
            <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
              {post.publishedAt ? formatDate(post.publishedAt.toISOString()) : "-"}
            </td>
            <td className="px-4 py-3">
              <div className="flex justify-end gap-2">
                <Link href={`/blog/${post.slug}`} target="_blank">
                  <Button variant="ghost" size="sm">
                    {post.status === "PUBLISHED" ? "View" : "Preview"}
                  </Button>
                </Link>
                <Link href={`/admin/blog/${post.id}`}>
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </Link>
              </div>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
