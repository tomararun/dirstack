import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { oauthProviders } from "@/lib/auth";
import { getSessionUser, safeCallbackUrl } from "@/lib/auth/session";
import type { FormState } from "@/lib/auth/actions";

export const metadata: Metadata = {
  title: "Log in",
  robots: { index: false },
};

interface Props {
  searchParams: { callbackUrl?: string; error?: string; reset?: string };
}

function noticeFor(searchParams: Props["searchParams"]): FormState | undefined {
  if (searchParams.reset) return { success: "Your password was changed. Log in with the new one." };
  switch (searchParams.error) {
    case undefined:
      return undefined;
    case "OAuthAccountNotLinked":
      return {
        error:
          "This email already has an account with a password. Log in with your password instead.",
      };
    case "AccessDenied":
      return { error: "Sign-in was cancelled or refused." };
    default:
      return { error: "Something went wrong while signing in. Please try again." };
  }
}

export default async function LoginPage({ searchParams }: Props) {
  const callbackUrl = safeCallbackUrl(searchParams.callbackUrl);
  if (await getSessionUser()) redirect(callbackUrl);

  const signupHref =
    callbackUrl === "/dashboard" ? "/signup" : `/signup?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  return (
    <AuthCard title="Welcome back" subtitle="Log in to your account to continue.">
      <OAuthButtons providers={oauthProviders} callbackUrl={callbackUrl} />
      <LoginForm callbackUrl={callbackUrl} notice={noticeFor(searchParams)} />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href={signupHref} className="font-medium text-primary hover:underline">
          Sign up
        </Link>
      </p>
    </AuthCard>
  );
}
