import Link from "next/link";

import { slugify } from "@/lib/content";

export function TagLinks({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  return (
    <ul className="flex flex-wrap gap-2 text-sm">
      {tags.map((name) => (
        <li key={name}>
          <Link href={`/tags/${slugify(name)}`} className="text-muted-foreground hover:text-foreground">
            #{name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
