import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "next-themes";
import { siteUrl } from "@/lib/site";
import { BookmarksProvider } from "@/components/bookmarks/bookmarks-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ToolVault - Discover the Best AI Tools & SaaS Products",
    template: "%s | ToolVault",
  },
  description:
    "Discover, compare, and find the best AI tools and SaaS products. One place for everything you need to build, ship, and grow your business.",
  keywords: [
    "AI tools",
    "SaaS directory",
    "software directory",
    "AI products",
    "software comparison",
  ],
  authors: [{ name: "ToolVault" }],
  creator: "ToolVault",
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "ToolVault",
    title: "ToolVault - Discover the Best AI Tools & SaaS Products",
    description:
      "Discover, compare, and find the best AI tools and SaaS products.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "ToolVault",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolVault - Discover the Best AI Tools & SaaS Products",
    description:
      "Discover, compare, and find the best AI tools and SaaS products.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} font-sans`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false}
        >
          <BookmarksProvider>{children}</BookmarksProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
