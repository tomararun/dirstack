import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, Card } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { PostForm } from "@/components/admin/post-form";
import { deletePost } from "../actions";

export const metadata: Metadata = { title: "Edit post · Admin", robots: { index: false } };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { saved?: string };
}) {
  await requireAdmin();
  const post = await prisma.blogPost.findUnique({ where: { id: params.id } });
  if (!post) notFound();

  return (
    <>
      <AdminHeader title={post.title} back={{ href: "/admin/blog", label: "Blog" }} />
      <div className="space-y-6">
        <Card>
          <PostForm
            saved={searchParams.saved === "created" ? "Post created." : undefined}
            initial={{
              id: post.id,
              title: post.title,
              slug: post.slug,
              excerpt: post.excerpt,
              content: post.content,
              coverImage: post.coverImage ?? "",
              authorName: post.authorName,
              tags: post.tags,
              status: post.status,
            }}
          />
        </Card>
        <Card title="Delete post" className="border-destructive/30">
          <ActionButton
            action={deletePost}
            values={{ id: post.id }}
            variant="destructive"
            size="default"
            confirm={`Permanently delete "${post.title}"?`}
          >
            Delete post
          </ActionButton>
        </Card>
      </div>
    </>
  );
}
