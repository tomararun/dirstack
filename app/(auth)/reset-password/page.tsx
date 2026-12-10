import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/password-forms";
import { Button } from "@/components/ui/button";
import { peekToken } from "@/lib/auth/tokens";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false },
};

interface Props {
  searchParams: { token?: string };
}

export default async function ResetPasswordPage({ searchParams }: Props) {
  const token = searchParams.token ?? "";
  // Only checked here, not used up: email scanners that open the link must
  // not burn it. The token is used up when the form is submitted.
  const valid = Boolean(await peekToken(token, "RESET_PASSWORD"));

  if (!valid) {
    return (
      <AuthCard
        title="This link has expired"
        subtitle="Reset links work once, for one hour. Request a new one below."
      >
        <Link href="/forgot-password">
          <Button className="w-full">Request a new link</Button>
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Choose a new password"
      subtitle="You'll be signed out on every device and can log in with the new password."
    >
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
