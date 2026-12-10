import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { SignupForm } from "@/components/auth/signup-form";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { oauthProviders } from "@/lib/auth";
import { getSessionUser, safeCallbackUrl } from "@/lib/auth/session";
import { siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sign up",
  description: `Create a free ${siteName} account to save listings and submit your own.`,
};

interface Props {
  searchParams: { callbackUrl?: string };
}

export default async function SignupPage({ searchParams }: Props) {
  const callbackUrl = safeCallbackUrl(searchParams.callbackUrl);
  if (await getSessionUser()) redirect(callbackUrl);

  const loginHref =
    callbackUrl === "/dashboard" ? "/login" : `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  return (
    <AuthCard
      title="Create your account"
      subtitle={`Join ${siteName} to save listings and submit your own.`}
    >
      <OAuthButtons providers={oauthProviders} callbackUrl={callbackUrl} />
      <SignupForm callbackUrl={callbackUrl} />
      <p className="mt-4 text-center text-xs text-muted-foreground">
        By creating an account you agree to our{" "}
        <Link href="/terms" className="underline hover:text-foreground">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline hover:text-foreground">
          Privacy Policy
        </Link>
        .
      </p>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href={loginHref} className="font-medium text-primary hover:underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
