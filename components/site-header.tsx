import Link from "next/link";

import { SearchDialog } from "@/components/search-dialog";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-heading font-semibold">
          Nam Hoai Nguyen
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/series" className="text-muted-foreground hover:text-foreground">
            Series
          </Link>
          <SearchDialog />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
