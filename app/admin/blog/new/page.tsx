import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, Card } from "@/components/admin/ui";
import { PostForm } from "@/components/admin/post-form";

export const metadata: Metadata = { title: "New post · Admin", robots: { index: false } };

export default async function NewPostPage() {
  const me = await requireAdmin();
  return (
    <>
      <AdminHeader title="New post" back={{ href: "/admin/blog", label: "Blog" }} />
      <Card>
        <PostForm
          initial={{
            title: "",
            slug: "",
            excerpt: "",
            content: "",
            coverImage: "",
            authorName: me.name ?? "",
            tags: [],
            status: "DRAFT",
          }}
        />
      </Card>
    </>
  );
}
