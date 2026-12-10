"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  FolderOpen,
  Inbox,
  LayoutDashboard,
  List,
  Mail,
  Star,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/submissions", label: "Submissions", icon: Inbox, count: "pending" as const },
  { href: "/admin/directories", label: "Directories", icon: Compass },
  { href: "/admin/listings", label: "Listings", icon: List },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/collections", label: "Collections", icon: FolderOpen },
  { href: "/admin/blog", label: "Blog", icon: BookOpen },
  { href: "/admin/newsletter", label: "Newsletter", icon: Mail },
  { href: "/admin/users", label: "Users", icon: Users },
];

export function AdminNav({ pending }: { pending: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {ITEMS.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        const count = item.count === "pending" ? pending : 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
            {count > 0 && (
              <span className="ml-auto rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold leading-none text-primary-foreground">
                <span className="sr-only">(</span>
                {count}
                <span className="sr-only"> waiting)</span>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
