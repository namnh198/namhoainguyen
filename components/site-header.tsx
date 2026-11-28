import Link from "next/link";

import { SearchDialog } from "@/components/search-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import { SITE_NAME } from "@/lib/site";

const NAV = [
  ["/series", "Series"],
  ["/bookmarks", "Bookmarks"],
  ["/about", "About"],
] as const;

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-4 px-4 py-1.5">
        <Link href="/" className="inline-flex min-h-11 items-center font-medium whitespace-nowrap">
          {SITE_NAME}
        </Link>
        <nav className="flex items-center text-sm">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center px-2 text-muted-foreground hover:text-foreground">
              {label}
            </Link>
          ))}
          <SearchDialog />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
