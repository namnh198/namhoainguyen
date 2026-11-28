import type { TocItem } from "@/lib/markdown";

export function TableOfContents({ items }: { items: TocItem[] }) {
  if (!items.length) return null;
  return (
    <nav aria-labelledby="toc-heading" className="text-sm">
      <p id="toc-heading" className="font-medium">
        On this page
      </p>
      <ul className="mt-3 space-y-1.5">
        {items.map((item) => (
          <li key={item.id} className={item.depth === 3 ? "pl-3" : undefined}>
            <a href={`#${item.id}`} className="block text-muted-foreground hover:text-foreground pointer-coarse:py-2.5">
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
