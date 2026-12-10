"use server";

import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { sendEmail, passwordResetEmail, verificationEmail } from "@/lib/email";
import { signIn, signOut, oauthProviders } from "./index";
import { hashPassword, passwordSchema } from "./password";
import { issueToken, consumeToken } from "./tokens";
import { requireUser, safeCallbackUrl } from "./session";

export interface FormState {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
}

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your email.")
  .max(254, "That email is too long.")
  .email("Enter a valid email address.");

function fieldErrors(error: z.ZodError): FormState {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return { fieldErrors: errors };
}

async function sendVerification(userId: string, email: string) {
  try {
    const token = await issueToken(userId, "VERIFY_EMAIL");
    await sendEmail(verificationEmail(email, token));
  } catch (error) {
    console.error("[auth] Could not send verification email:", error);
  }
}

// --- log in / out ----------------------------------------------------------

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = z
    .object({ email: emailSchema, password: z.string().min(1, "Enter your password.") })
    .safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return fieldErrors(parsed.error);

  try {
    await signIn("credentials", {
      ...parsed.data,
      redirectTo: safeCallbackUrl(formData.get("callbackUrl")),
    });
  } catch (error) {
    // A successful sign-in throws Next's redirect, which must pass through.
    if (error instanceof AuthError) return { error: "Incorrect email or password." };
    throw error;
  }
  return {};
}

export async function loginWithProvider(formData: FormData): Promise<void> {
  const provider = String(formData.get("provider"));
  if (!oauthProviders.some((p) => p.id === provider)) redirect("/login");
  await signIn(provider, { redirectTo: safeCallbackUrl(formData.get("callbackUrl")) });
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: "/" });
}

// --- sign up ---------------------------------------------------------------

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = z
    .object({
      name: z.string().trim().min(1, "Enter your name.").max(80, "Use at most 80 characters."),
      email: emailSchema,
      password: passwordSchema,
    })
    .safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
    });
  if (!parsed.success) return fieldErrors(parsed.error);
  const { name, email, password } = parsed.data;

  const taken = { fieldErrors: { email: "An account with this email already exists. Log in instead." } };
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) return taken;

  let userId: string;
  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash: await hashPassword(password) },
    });
    userId = user.id;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return taken;
    throw error;
  }

  await sendVerification(userId, email);

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: safeCallbackUrl(formData.get("callbackUrl")),
    });
  } catch (error) {
    if (error instanceof AuthError) redirect("/login");
    throw error;
  }
  return {};
}

// --- email verification ----------------------------------------------------

export async function resendVerification(_prev?: FormState, _formData?: FormData): Promise<FormState> {
  const user = await requireUser();
  if (user.emailConfirmed) return { success: "Your email is already confirmed." };
  await sendVerification(user.id, user.email!);
  return { success: `We sent a new confirmation link to ${user.email}.` };
}

// --- password reset --------------------------------------------------------

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { fieldErrors: { email: parsed.error.issues[0].message } };
  const email = parsed.data;

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (user) {
    try {
      const token = await issueToken(user.id, "RESET_PASSWORD");
      await sendEmail(passwordResetEmail(email, token));
    } catch (error) {
      console.error("[auth] Could not send password reset email:", error);
    }
  }

  // Same answer either way, so this form cannot be used to find accounts.
  return {
    success: `If an account exists for ${email}, we've sent a link to reset its password. It works for one hour.`,
  };
}

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = z
    .object({ token: z.string().min(1), password: passwordSchema, confirm: z.string() })
    .refine((data) => data.password === data.confirm, {
      message: "The passwords do not match.",
      path: ["confirm"],
    })
    .safeParse({
      token: formData.get("token"),
      password: formData.get("password"),
      confirm: formData.get("confirm"),
    });
  if (!parsed.success) return fieldErrors(parsed.error);

  const userId = await consumeToken(parsed.data.token, "RESET_PASSWORD");
  if (!userId) {
    return { error: "This reset link is invalid or has expired. Request a new one." };
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { emailVerified: true } });
  await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash: await hashPassword(parsed.data.password),
      // Signs out every existing session.
      sessionVersion: { increment: 1 },
      // Following the emailed link proves the address belongs to them.
      emailVerified: user?.emailVerified ?? new Date(),
    },
  });

  redirect("/login?reset=1");
}
