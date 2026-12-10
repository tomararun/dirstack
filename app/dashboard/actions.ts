"use server";

import { revalidatePath } from "next/cache";
import { AuthError } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { signIn, signOut } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { hashPassword, passwordSchema, verifyPassword } from "@/lib/auth/password";
import type { FormState } from "@/lib/auth/actions";

function firstErrors(error: z.ZodError): FormState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
  return { fieldErrors };
}

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = z
    .object({
      name: z.string().trim().min(1, "Enter your name.").max(80, "Use at most 80 characters."),
      bio: z.string().trim().max(300, "Use at most 300 characters."),
    })
    .safeParse({ name: formData.get("name"), bio: formData.get("bio") ?? "" });
  if (!parsed.success) return firstErrors(parsed.error);

  await prisma.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name, bio: parsed.data.bio || null },
  });
  revalidatePath("/dashboard");
  return { success: "Profile saved." };
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const sessionUser = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: sessionUser.id } });

  const parsed = z
    .object({ current: z.string(), password: passwordSchema, confirm: z.string() })
    .refine((data) => data.password === data.confirm, {
      message: "The passwords do not match.",
      path: ["confirm"],
    })
    .safeParse({
      current: formData.get("current") ?? "",
      password: formData.get("password"),
      confirm: formData.get("confirm"),
    });
  if (!parsed.success) return firstErrors(parsed.error);

  // Accounts created through Google / GitHub have no password yet and may set one.
  if (user.passwordHash && !(await verifyPassword(parsed.data.current, user.passwordHash))) {
    return { fieldErrors: { current: "That is not your current password." } };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await hashPassword(parsed.data.password),
      // Signs out every other device...
      sessionVersion: { increment: 1 },
    },
  });

  // ...and this one gets a fresh session so it stays signed in.
  try {
    await signIn("credentials", {
      email: user.email,
      password: parsed.data.password,
      redirectTo: "/dashboard?tab=account&saved=password",
    });
  } catch (error) {
    if (error instanceof AuthError) return { error: "Password changed. Please log in again." };
    throw error;
  }
  return {};
}

export async function deleteAccount(_prev: FormState, formData: FormData): Promise<FormState> {
  const sessionUser = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: sessionUser.id } });

  if (String(formData.get("confirm") ?? "").trim() !== "DELETE") {
    return { fieldErrors: { confirm: 'Type DELETE to confirm.' } };
  }
  if (user.passwordHash) {
    const ok = await verifyPassword(String(formData.get("password") ?? ""), user.passwordHash);
    if (!ok) return { fieldErrors: { password: "That is not your password." } };
  }
  if (user.role === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: "ADMIN" } });
    if (admins <= 1) {
      return { error: "You are the only admin. Make someone else an admin before deleting this account." };
    }
  }

  // Cascades to OAuth accounts, tokens, bookmarks and reviews. Listings the
  // user submitted stay, without an owner.
  // TODO(phase 3): recompute listing rating and bookmark counters once
  // reviews and bookmarks are written by users.
  await prisma.user.delete({ where: { id: user.id } });
  await signOut({ redirectTo: "/" });
  return {};
}
