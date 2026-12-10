import type { Metadata } from "next";
import type { Prisma, Role } from "@prisma/client";
import { Search } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/session";
import { AdminHeader, EmptyRow, Pagination, StatusBadge, Table, pageNumber } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PAGE_SIZE } from "@/lib/admin/constants";
import { formatDate } from "@/lib/utils";
import { deleteUser, setUserRole } from "./actions";

export const metadata: Metadata = { title: "Users · Admin", robots: { index: false } };

interface Props {
  searchParams: { q?: string; role?: string; page?: string };
}

export default async function AdminUsersPage({ searchParams }: Props) {
  const me = await requireAdmin();
  const q = (searchParams.q ?? "").trim().slice(0, 100);
  const role: Role | undefined =
    searchParams.role === "ADMIN" || searchParams.role === "USER" ? searchParams.role : undefined;
  const page = pageNumber(searchParams.page);

  const where: Prisma.UserWhereInput = {
    ...(q
      ? { OR: [{ email: { contains: q, mode: "insensitive" } }, { name: { contains: q, mode: "insensitive" } }] }
      : {}),
    ...(role ? { role } : {}),
  };

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        passwordHash: true,
        createdAt: true,
        accounts: { select: { provider: true } },
        _count: { select: { listings: true } },
      },
    }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <AdminHeader title="Users" description={`${total} ${total === 1 ? "account" : "accounts"}`} />

      <form className="mb-5 flex flex-col gap-2 sm:flex-row" role="search">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={q} placeholder="Search by name or email" aria-label="Search users" className="pl-9" />
        </div>
        <select
          name="role"
          defaultValue={role ?? ""}
          aria-label="Role"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
        >
          <option value="">Everyone</option>
          <option value="ADMIN">Admins</option>
          <option value="USER">Regular users</option>
        </select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
      </form>

      <Table
        head={
          <tr>
            <th className="px-4 py-3 font-medium">User</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Signs in with</th>
            <th className="px-4 py-3 font-medium">Joined</th>
            <th className="px-4 py-3 font-medium text-right">Submissions</th>
            <th className="px-4 py-3 font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        }
      >
        {users.length === 0 && <EmptyRow colSpan={6}>No users match.</EmptyRow>}
        {users.map((user) => {
          const isMe = user.id === me.id;
          const methods = [
            ...(user.passwordHash ? ["Password"] : []),
            ...user.accounts.map((a) => a.provider.charAt(0).toUpperCase() + a.provider.slice(1)),
          ];
          return (
            <tr key={user.id}>
              <td className="px-4 py-3">
                <p className="font-medium">
                  {user.name || "No name"}
                  {isMe && <span className="ml-1.5 text-xs text-muted-foreground">(you)</span>}
                </p>
                <p className="text-xs text-muted-foreground">
                  {user.email}
                  {!user.emailVerified && <span className="ml-1.5 text-amber-600 dark:text-amber-400">not confirmed</span>}
                </p>
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={user.role} label={user.role === "ADMIN" ? "admin" : "user"} />
              </td>
              <td className="px-4 py-3 text-muted-foreground">{methods.join(", ") || "-"}</td>
              <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                {formatDate(user.createdAt.toISOString())}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{user._count.listings}</td>
              <td className="px-4 py-3">
                {!isMe && (
                  <div className="flex justify-end gap-2">
                    {user.role === "ADMIN" ? (
                      <ActionButton
                        action={setUserRole}
                        values={{ id: user.id, role: "USER" }}
                        confirm={`Remove admin rights from ${user.email}?`}
                      >
                        Remove admin
                      </ActionButton>
                    ) : (
                      <>
                        <ActionButton
                          action={setUserRole}
                          values={{ id: user.id, role: "ADMIN" }}
                          confirm={`Make ${user.email} an admin? They will be able to change everything on the site.`}
                        >
                          Make admin
                        </ActionButton>
                        <ActionButton
                          action={deleteUser}
                          values={{ id: user.id }}
                          variant="ghost"
                          confirm={`Permanently delete the account ${user.email}? Their saved listings and reviews are removed. This cannot be undone.`}
                        >
                          Delete
                        </ActionButton>
                      </>
                    )}
                  </div>
                )}
              </td>
            </tr>
          );
        })}
      </Table>
      <Pagination page={page} pageCount={pageCount} basePath="/admin/users" params={{ q: q || undefined, role }} />
    </>
  );
}
