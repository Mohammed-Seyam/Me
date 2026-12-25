import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * Server-friendly scroll reveal. The hidden state only applies once JS has
 * marked <html class="js">, and a single RevealObserver flips elements on.
 */
export function Reveal({
  as: Tag = "div",
  delay = 0,
  className,
  children,
  id,
}: {
  as?: ElementType;
  delay?: number;
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <Tag
      id={id}
      data-reveal=""
      className={className}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
