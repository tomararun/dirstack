"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/components/ui/dynamic-icon";
import { siteName } from "@/lib/site";
import {
  Menu,
  X,
  ChevronDown,
  Sparkles,
  FolderOpen,
  PlusCircle,
  Newspaper,
  CreditCard,
  LogIn,
  UserPlus,
  Search,
  LayoutDashboard,
  LogOut,
  Shield,
} from "lucide-react";
import { logout } from "@/lib/auth/actions";

export interface NavDirectory {
  slug: string;
  name: string;
  icon: string;
  color: string;
  tagline: string;
}

export interface NavUser {
  name: string | null;
  email: string;
  isAdmin: boolean;
}

function initials(user: NavUser): string {
  const source = user.name?.trim() || user.email;
  return source
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);
  return ref;
}

const menuItemClass =
  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

function AccountMenu({ user }: { user: NavUser }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const ref = useDismiss(open, () => setOpen(false));

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Account menu"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
      >
        {initials(user)}
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-border bg-background p-2 shadow-xl">
          <div className="px-3 py-2 mb-1 border-b border-border">
            <p className="text-sm font-medium truncate">{user.name || "Your account"}</p>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>
          <Link href="/dashboard" className={menuItemClass}>
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
          {user.isAdmin && (
            <Link href="/admin" className={menuItemClass}>
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          )}
          <form action={logout}>
            <button type="submit" className={menuItemClass}>
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

const navLinks = [
  { name: "Collections", href: "/collections", icon: FolderOpen },
  { name: "Submit", href: "/submit", icon: PlusCircle },
  { name: "Blog", href: "/blog", icon: Newspaper },
  { name: "Pricing", href: "/pricing", icon: CreditCard },
];

interface NavbarProps {
  directories: NavDirectory[];
  user: NavUser | null;
}

export function Navbar({ directories, user }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDirectoriesOpen, setIsDirectoriesOpen] = useState(false);
  const closeDirectories = useCallback(() => setIsDirectoriesOpen(false), []);
  const dropdownRef = useDismiss(isDirectoriesOpen, closeDirectories);
  const pathname = usePathname();

  const inDirectory = directories.some(
    (d) => pathname === `/${d.slug}` || pathname.startsWith(`/${d.slug}/`)
  );

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsDirectoriesOpen(false);
  }, [pathname]);

  const linkClass = (active: boolean) =>
    cn(
      "relative px-3 py-2 text-sm font-medium rounded-lg transition-colors",
      active
        ? "text-foreground bg-accent"
        : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
    );

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled || isMobileMenuOpen
          ? "bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-border/50 shadow-sm"
          : "bg-transparent"
      )}
    >
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight">{siteName}</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            <Link href="/" className={linkClass(pathname === "/")}>
              Home
            </Link>

            {directories.length > 0 && (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDirectoriesOpen((open) => !open)}
                  aria-expanded={isDirectoriesOpen}
                  aria-haspopup="true"
                  className={cn(linkClass(inDirectory), "flex items-center gap-1")}
                >
                  Directories
                  <ChevronDown
                    className={cn("h-4 w-4 transition-transform", isDirectoriesOpen && "rotate-180")}
                  />
                </button>
                {isDirectoriesOpen && (
                  <div className="absolute left-0 top-full mt-2 w-[32rem] max-h-[70vh] overflow-y-auto rounded-2xl border border-border bg-background p-2 shadow-xl">
                    <div className="grid grid-cols-2 gap-1">
                      {directories.map((directory) => (
                        <Link
                          key={directory.slug}
                          href={`/${directory.slug}`}
                          className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-accent"
                        >
                          <div
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                            style={{ backgroundColor: `${directory.color}15` }}
                          >
                            <DynamicIcon
                              name={directory.icon}
                              className="h-4 w-4"
                              style={{ color: directory.color }}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium">{directory.name}</p>
                            {directory.tagline && (
                              <p className="text-xs text-muted-foreground line-clamp-1">
                                {directory.tagline}
                              </p>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {navLinks.map((link) => (
              <Link key={link.name} href={link.href} className={linkClass(pathname === link.href)}>
                {link.name}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/search"
              aria-label="Search"
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
            >
              <Search className="h-4 w-4" />
            </Link>
            <ThemeToggle />
            {user ? (
              <AccountMenu user={user} />
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <LogIn className="h-4 w-4" />
                    Log In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm" className="gap-2">
                    <UserPlus className="h-4 w-4" />
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-accent"
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-border bg-background/95 backdrop-blur-xl px-4 py-4 space-y-1">
          <Link
            href="/search"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent/50 hover:text-foreground"
          >
            <Search className="h-4 w-4" />
            Search
          </Link>

          {directories.length > 0 && (
            <div className="pt-2">
              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Directories
              </p>
              {directories.map((directory) => {
                const active =
                  pathname === `/${directory.slug}` || pathname.startsWith(`/${directory.slug}/`);
                return (
                  <Link
                    key={directory.slug}
                    href={`/${directory.slug}`}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      active
                        ? "bg-accent text-foreground"
                        : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    )}
                  >
                    <DynamicIcon
                      name={directory.icon}
                      className="h-4 w-4"
                      style={{ color: directory.color }}
                    />
                    {directory.name}
                  </Link>
                );
              })}
            </div>
          )}

          <div className="pt-2 border-t border-border mt-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  pathname === link.href
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                )}
              >
                <link.icon className="h-4 w-4" />
                {link.name}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-border mt-3 flex flex-col gap-2">
            {user ? (
              <>
                <p className="px-3 text-xs text-muted-foreground truncate">
                  Signed in as {user.email}
                </p>
                <Link href="/dashboard">
                  <Button variant="outline" className="w-full justify-center gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
                {user.isAdmin && (
                  <Link href="/admin">
                    <Button variant="outline" className="w-full justify-center gap-2">
                      <Shield className="h-4 w-4" />
                      Admin
                    </Button>
                  </Link>
                )}
                <form action={logout}>
                  <Button type="submit" variant="ghost" className="w-full justify-center gap-2">
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </Button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="outline" className="w-full justify-center gap-2">
                    <LogIn className="h-4 w-4" />
                    Log In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button className="w-full justify-center gap-2">
                    <UserPlus className="h-4 w-4" />
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
