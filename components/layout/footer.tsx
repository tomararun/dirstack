import Link from "next/link";
import { Sparkles, Github, Twitter, Linkedin, Mail } from "lucide-react";
import { getPublishedDirectories } from "@/lib/db/queries";
import { siteName, socialLinks } from "@/lib/site";

type FooterLink = { name: string; href: string };

const staticLinks: Record<string, FooterLink[]> = {
  Explore: [
    { name: "Search", href: "/search" },
    { name: "Categories", href: "/categories" },
    { name: "Collections", href: "/collections" },
    { name: "Pricing", href: "/pricing" },
    { name: "Submit a Listing", href: "/submit" },
  ],
  Company: [
    { name: "About", href: "/about" },
    { name: "Blog", href: "/blog" },
    { name: "Contact", href: "/contact" },
  ],
  Legal: [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
    { name: "Cookie Policy", href: "/cookies" },
  ],
};

const SOCIAL_ICONS: Record<string, typeof Github> = {
  "X (Twitter)": Twitter,
  GitHub: Github,
  LinkedIn: Linkedin,
};

const iconClass = "p-2 rounded-lg bg-accent hover:bg-accent/80 transition-colors";

export async function Footer() {
  const directories = await getPublishedDirectories();
  const footerLinks: Record<string, FooterLink[]> = {
    Directories: directories.map((d) => ({ name: d.name, href: `/${d.slug}` })),
    ...staticLinks,
  };

  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">{siteName}</span>
            </Link>
            <p className="text-sm text-muted-foreground mb-4 max-w-xs">
              Curated directories of AI tools, newsletters, guides, courses and more, in one place.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((link) => {
                const Icon = SOCIAL_ICONS[link.name] ?? Mail;
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className={iconClass}
                    aria-label={`${siteName} on ${link.name}`}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
              <Link href="/contact" className={iconClass} aria-label="Contact us">
                <Mail className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold mb-3">{category}</h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} {siteName}. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground">Made with care for the AI community.</p>
        </div>
      </div>
    </footer>
  );
}
