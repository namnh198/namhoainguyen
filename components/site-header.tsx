"use client";

import { Search } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { SiteHeader as ArcSiteHeader, type SiteHeaderItem } from "@/components/arc/blocks/site-header/site-header";
import { Button } from "@/components/arc/button/button";
import { ClientLinks } from "@/components/client-links";
import { SearchDialog } from "@/components/search-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import { SITE_NAME } from "@/lib/site";
import { navSection } from "@/lib/utils";

const ITEMS: SiteHeaderItem[] = [
  { value: "notes", label: "Notes", href: "/notes" },
  { value: "series", label: "Series", href: "/series" },
  { value: "bookmarks", label: "Bookmarks", href: "/bookmarks" },
  { value: "about", label: "About", href: "/about" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    // Arc's header has no slot for extra controls, so this wrapper sticks instead and lays search and theme over its bar.
    <div className="sticky top-0 z-20">
      <ClientLinks>
        <ArcSiteHeader
          variant="simple"
          brand={{ name: SITE_NAME, href: "/", mark: <></> }}
          items={ITEMS}
          current={navSection(pathname)}
          secondaryAction={null}
          primaryAction={null}
          sticky={false}
        />
      </ClientLinks>
      {/* Same width and gutter as the header's bar (64px tall). Below 760px it stops short of Arc's 40px menu button. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-16">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-end gap-2 px-(--space-6) max-[759px]:pr-[calc(var(--space-4)+48px)] max-[759px]:pl-(--space-4)">
          <div className="pointer-events-auto flex items-center gap-2">
            <Button
              variant="ghost"
              size="md"
              aria-label="Search"
              aria-keyshortcuts="Meta+K Control+K"
              title="Search (⌘K / Ctrl+K)"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={16} strokeWidth={1.75} aria-hidden="true" />
              <span className="max-sm:hidden">Search</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </div>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
