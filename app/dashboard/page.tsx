import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark, Upload, User, KeyRound, LogOut, Shield } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireUser } from "@/lib/auth/session";
import { logout } from "@/lib/auth/actions";
import { getBookmarkedListings, getSubmissions, type Submission } from "@/lib/db/queries";
import { ToolCard } from "@/components/cards/tool-card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  DeleteAccountForm,
  PasswordForm,
  ProfileForm,
  VerifyEmailBanner,
} from "@/components/dashboard/account-forms";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

const TABS = [
  { id: "saved", label: "Saved", icon: Bookmark },
  { id: "submissions", label: "My Submissions", icon: Upload },
  { id: "profile", label: "Profile", icon: User },
  { id: "account", label: "Account", icon: KeyRound },
] as const;

type Tab = (typeof TABS)[number]["id"];

interface Props {
  searchParams: { tab?: string; saved?: string };
}

const STATUS_STYLES: Record<Submission["status"], string> = {
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  published: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  rejected: "bg-destructive/10 text-destructive",
  archived: "bg-muted text-muted-foreground",
};

const STATUS_LABELS: Record<Submission["status"], string> = {
  pending: "In review",
  published: "Published",
  rejected: "Not accepted",
  archived: "Archived",
};

function initials(name: string | null | undefined, email: string): string {
  const source = name?.trim() || email;
  return source
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function EmptyState({
  icon: Icon,
  title,
  text,
  href,
  cta,
}: {
  icon: typeof Bookmark;
  title: string;
  text: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="text-center py-16 border border-dashed border-border rounded-2xl">
      <Icon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
      <h3 className="font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4">{text}</p>
      <Link href={href}>
        <Button>{cta}</Button>
      </Link>
    </div>
  );
}

export default async function DashboardPage({ searchParams }: Props) {
  const sessionUser = await requireUser("/dashboard");
  const tab: Tab = TABS.some((t) => t.id === searchParams.tab) ? (searchParams.tab as Tab) : "saved";

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: sessionUser.id },
    select: { name: true, email: true, bio: true, image: true, passwordHash: true, emailVerified: true, role: true },
  });
  const hasPassword = Boolean(user.passwordHash);

  const [saved, submissions] = await Promise.all([
    tab === "saved" ? getBookmarkedListings(sessionUser.id) : Promise.resolve([]),
    tab === "submissions" ? getSubmissions(sessionUser.id) : Promise.resolve([]),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {!user.emailVerified && <VerifyEmailBanner email={user.email} />}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-64 shrink-0">
          <div className="p-4 rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
              <div className="h-12 w-12 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary">
                {initials(user.name, user.email)}
              </div>
              <div className="min-w-0">
                <p className="font-semibold truncate">{user.name || "Your account"}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>
            <nav className="space-y-1" aria-label="Dashboard">
              {TABS.map((item) => (
                <Link
                  key={item.id}
                  href={`/dashboard?tab=${item.id}`}
                  aria-current={tab === item.id ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    tab === item.id
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
                >
                  <Shield className="h-4 w-4" />
                  Admin
                </Link>
              )}
            </nav>
            <div className="mt-6 pt-4 border-t border-border">
              <form action={logout}>
                <button
                  type="submit"
                  className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </aside>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {tab === "saved" && (
            <section>
              <h1 className="text-2xl font-bold mb-2">Saved</h1>
              <p className="text-muted-foreground mb-6">Listings you have bookmarked for later</p>
              {saved.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {saved.map((listing) => (
                    <ToolCard key={listing.id} tool={listing} showDirectory />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Bookmark}
                  title="Nothing saved yet"
                  text="Browse the directories and save what you want to come back to."
                  href="/#directories"
                  cta="Browse directories"
                />
              )}
            </section>
          )}

          {tab === "submissions" && (
            <section>
              <h1 className="text-2xl font-bold mb-2">My Submissions</h1>
              <p className="text-muted-foreground mb-6">Everything you have submitted and where it stands</p>
              {submissions.length > 0 ? (
                <ul className="space-y-3">
                  {submissions.map((submission) => (
                    <li
                      key={submission.id}
                      className="flex flex-col gap-2 p-4 rounded-xl border border-border bg-card sm:flex-row sm:items-center sm:gap-4"
                    >
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate">
                          {submission.status === "published" ? (
                            <Link
                              href={`/${submission.directorySlug}/${submission.slug}`}
                              className="hover:text-primary"
                            >
                              {submission.name}
                            </Link>
                          ) : (
                            submission.name
                          )}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {submission.directoryName} · submitted {formatDate(submission.submittedAt)}
                        </p>
                        {submission.status === "rejected" && submission.rejectionReason && (
                          <p className="mt-1 text-sm text-muted-foreground">
                            Reason: {submission.rejectionReason}
                          </p>
                        )}
                      </div>
                      <span
                        className={cn(
                          "self-start sm:self-center text-xs px-2.5 py-1 rounded-full font-medium",
                          STATUS_STYLES[submission.status]
                        )}
                      >
                        {STATUS_LABELS[submission.status]}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={Upload}
                  title="No submissions yet"
                  text="Know something that belongs in a directory? Submit it for review."
                  href="/submit"
                  cta="Submit a listing"
                />
              )}
            </section>
          )}

          {tab === "profile" && (
            <section>
              <h1 className="text-2xl font-bold mb-2">Profile</h1>
              <p className="text-muted-foreground mb-6">How you appear on the site</p>
              <div className="p-6 rounded-2xl border border-border bg-card max-w-lg">
                <ProfileForm name={user.name ?? ""} email={user.email} bio={user.bio ?? ""} />
              </div>
            </section>
          )}

          {tab === "account" && (
            <section className="space-y-8 max-w-lg">
              <div>
                <h1 className="text-2xl font-bold mb-2">Account</h1>
                <p className="text-muted-foreground">Password and account removal</p>
              </div>
              <div className="p-6 rounded-2xl border border-border bg-card">
                <h2 className="font-semibold mb-1">{hasPassword ? "Change password" : "Set a password"}</h2>
                <p className="text-sm text-muted-foreground mb-5">
                  {hasPassword
                    ? "Choose a new password for logging in with your email."
                    : "You sign in with Google or GitHub. Set a password to also log in with your email."}
                </p>
                {/* Keyed so the form remounts and shows the notice after the redirect. */}
                <PasswordForm
                  key={searchParams.saved ?? "form"}
                  hasPassword={hasPassword}
                  saved={searchParams.saved === "password"}
                />
              </div>
              <div className="p-6 rounded-2xl border border-destructive/30 bg-card">
                <h2 className="font-semibold mb-1 text-destructive">Delete account</h2>
                <p className="text-sm text-muted-foreground mb-5">
                  Permanently removes your account, saved listings and reviews. Listings you submitted
                  stay on the site. This cannot be undone.
                </p>
                <Separator className="mb-5" />
                <DeleteAccountForm hasPassword={hasPassword} />
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
