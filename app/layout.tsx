import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";

import { Analytics } from "@/components/analytics";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "@/components/arc/foundation.css";
import "./globals.css";

// Arc: Geist for large headings, Inter for everything else.
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin", "vietnamese"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
});

// Only code blocks use it, so it loads when a page needs it instead of competing with the first paint on every page.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "vietnamese"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: { siteName: SITE_NAME, type: "website" },
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes sets the theme class and data-theme on <html> before hydration.
    <html
      lang="en"
      data-accent="blue"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geist.variable} ${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute={["class", "data-theme"]}
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SiteHeader />
          {/* A size container as wide as Arc's header (scrollbar excluded), so page gutters switch at the same width. */}
          <div className="@container/page flex flex-1 flex-col">{children}</div>
          <SiteFooter year={new Date().getFullYear()} />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
