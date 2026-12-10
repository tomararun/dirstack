"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import type { FormState } from "@/lib/auth/actions";
import { imageUrlSchema, isUniqueViolation, list, slugSchema, text, toFieldErrors } from "@/lib/admin/validation";

const postSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(150),
  slug: slugSchema,
  excerpt: z.string().trim().max(300),
  content: z.string().max(100_000, "The post is too long."),
  coverImage: z.union([z.literal(""), imageUrlSchema]),
  authorName: z.string().trim().max(80),
  tags: z.array(z.string().trim().toLowerCase().min(1).max(40)).max(10, "Use at most 10 tags."),
  status: z.enum(["DRAFT", "PUBLISHED"]),
});

function readTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(formData, "id");
  const parsed = postSchema.safeParse({
    title: text(formData, "title"),
    slug: text(formData, "slug"),
    excerpt: text(formData, "excerpt"),
    content: text(formData, "content"),
    coverImage: text(formData, "coverImage"),
    authorName: text(formData, "authorName"),
    tags: list(formData.get("tags")),
    status: text(formData, "status"),
  });
  if (!parsed.success) return toFieldErrors(parsed.error);

  const existing = id ? await prisma.blogPost.findUnique({ where: { id }, select: { publishedAt: true } }) : null;
  if (id && !existing) return { error: "This post no longer exists." };

  const data = {
    ...parsed.data,
    coverImage: parsed.data.coverImage || null,
    readTime: readTime(parsed.data.content),
    publishedAt: parsed.data.status === "PUBLISHED" ? existing?.publishedAt ?? new Date() : existing?.publishedAt ?? null,
  };

  let createdId: string | null = null;
  try {
    if (id) {
      await prisma.blogPost.update({ where: { id }, data });
    } else {
      createdId = (await prisma.blogPost.create({ data })).id;
    }
  } catch (error) {
    if (isUniqueViolation(error)) return { fieldErrors: { slug: "Another post already uses this URL name." } };
    throw error;
  }

  revalidatePath("/admin", "layout");
  revalidatePath("/blog");
  if (createdId) redirect(`/admin/blog/${createdId}?saved=created`);
  return { success: "Saved." };
}

export async function deletePost(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  await prisma.blogPost.delete({ where: { id: text(formData, "id") } }).catch(() => null);
  revalidatePath("/admin", "layout");
  revalidatePath("/blog");
  redirect("/admin/blog?deleted=1");
}
