import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { verifyEmailToken } from "@/lib/auth/verify";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Confirm your email",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

interface Props {
  searchParams: { token?: string };
}

export default async function VerifyEmailPage({ searchParams }: Props) {
  const ok = await verifyEmailToken(searchParams.token ?? "");
  const user = await getSessionUser();

  if (ok) {
    return (
      <AuthCard title="Email confirmed" subtitle="Thanks! Your email address is confirmed.">
        <Link href={user ? "/dashboard" : "/login"}>
          <Button className="w-full">{user ? "Go to your dashboard" : "Log in"}</Button>
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="This link has expired"
      subtitle="Confirmation links work once, for 24 hours. You can send a new one from your dashboard."
    >
      <Link href={user ? "/dashboard" : "/login"}>
        <Button className="w-full">{user ? "Go to your dashboard" : "Log in"}</Button>
      </Link>
    </AuthCard>
  );
}
