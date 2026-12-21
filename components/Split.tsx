import type { ElementType } from "react";

/**
 * Headline whose words rise out of a mask when scrolled into view.
 * The animation itself lives in app/page.tsx (it targets [data-split] / .sw-i),
 * so without JS or with reduced motion the text simply shows.
 */
export default function Split({
  text,
  as: Tag = "h2",
  className,
  accent,
}: {
  text: string;
  accent?: string; // words (from `text`) rendered in the accent style
  as?: ElementType;
  className?: string;
}) {
  const acc = accent ? accent.split(" ") : [];
  return (
    <Tag className={className} data-split aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden="true">
          {i > 0 && " "}
          <span className="sw">
            <span className={`sw-i${acc.includes(w) ? " sw-accent" : ""}`}>
              {w}
            </span>
          </span>
        </span>
      ))}
    </Tag>
  );
}
