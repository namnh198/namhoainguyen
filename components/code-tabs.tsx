import { Children, cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode, useId } from "react";

type CodeChild = ReactElement<{ "data-title"?: string }>;

// Inside JSX, rehype-shiki hands each highlighted block over wrapped in a fragment.
function codeBlocks(children: ReactNode): CodeChild[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child)) return [];
    if (child.type === Fragment) return codeBlocks((child.props as { children?: ReactNode }).children);
    return [child as CodeChild];
  });
}

/**
 * Tabbed code blocks for .mdx notes. Each child is a fenced code block; its `title="…"` names the
 * tab. Tabs are radio inputs styled in CSS, so no client JavaScript ships.
 */
export function CodeTabs({ children }: { children: ReactNode }) {
  const name = useId();
  const blocks = codeBlocks(children);

  return (
    <div className="code-tabs not-prose my-6" role="radiogroup" aria-label="Code variants">
      {blocks.map((block, i) => {
        const id = `${name}-${i}`;
        return [
          <input key={`i${i}`} type="radio" id={id} name={name} defaultChecked={i === 0} className="sr-only" />,
          <label key={`l${i}`} htmlFor={id}>
            {block.props["data-title"] ?? `Tab ${i + 1}`}
          </label>,
          <div key={`p${i}`} className="code-tab-panel">
            {cloneElement(block, { "data-title": undefined })}
          </div>,
        ];
      })}
    </div>
  );
}
