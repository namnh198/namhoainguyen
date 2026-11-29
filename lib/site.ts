export const SITE_URL = "https://namhoainguyen.com";
export const SITE_NAME = "Nam Hoai Nguyen";
export const SITE_DESCRIPTION = "Notes from learning and research.";
export const GITHUB_URL = "https://github.com/namnh198";

/** Shown on the home page and at the top of /about. */
export const AUTHOR_SUMMARY =
  "I'm a full-stack engineer in Ho Chi Minh City. I build e-commerce stores on Magento and web apps with React and Next.js, and I keep notes here so the second time takes minutes instead of an afternoon.";

/** The "What I do" paragraphs on /about. */
export const AUTHOR_INTRO = [
  "By day I write PHP and TypeScript: Magento 2 modules and the React apps beside them. By night I tinker with the tools underneath, from Docker and Git to my editor and dotfiles. Notes here are in English, sometimes in Vietnamese.",
];

/** A page's `alternates` metadata: its canonical path and the RSS link. A page's alternates replace the layout's, so the feed link is repeated. */
export const pageAlternates = (path: string) => ({ canonical: path, types: { "application/rss+xml": "/rss.xml" } });
