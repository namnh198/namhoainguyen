import Link from "next/link";

import { slugify } from "@/lib/utils";

export function TagLinks({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  return (
    <ul className="flex flex-wrap gap-2 text-sm">
      {tags.map((name) => (
        <li key={name}>
          <Link href={`/tags/${slugify(name)}`} className="inline-flex items-center text-muted-foreground hover:text-foreground pointer-coarse:min-h-11">
            #{name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
