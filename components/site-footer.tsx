"use client";

import { SiteFooter as ArcSiteFooter } from "@/components/arc/blocks/site-footer/site-footer";
import { ClientLinks } from "@/components/client-links";
import { GITHUB_URL, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

const LINKS = [
  { label: "Notes", href: "/notes" },
  { label: "Series", href: "/series" },
  { label: "Bookmarks", href: "/bookmarks" },
  { label: "About", href: "/about" },
];

const SOCIALS = [
  { label: "GitHub", href: GITHUB_URL, external: true },
  { label: "RSS", href: "/rss.xml" },
];

/** `year` comes from the server so the build and the browser render the same text. */
export function SiteFooter({ year }: { year: number }) {
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <ClientLinks>
        <ArcSiteFooter
          variant="minimal"
          brand={{ name: SITE_NAME, href: "/", mark: <></> }}
          tagline={SITE_DESCRIPTION}
          links={LINKS}
          socials={SOCIALS}
          legal={[]}
          status={null}
          newsletter={null}
          year={year}
        />
      </ClientLinks>
    </div>
  );
}
