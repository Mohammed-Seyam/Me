"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { flushSync } from "react-dom";

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => unknown;
};

/**
 * Renders both icons and lets CSS pick one based on the `.dark` class, so the
 * server and client markup are identical (no hydration mismatch, no flash).
 *
 * The switch itself is a single View Transition crossfade (one compositor
 * animation) rather than thousands of per-element colour transitions.
 * Browsers without the API, and reduced-motion users, get an instant switch.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  const toggle = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    const apply = () => {
      const root = document.documentElement;
      root.classList.remove("light", "dark");
      root.classList.add(next);
      root.style.colorScheme = next;
      flushSync(() => setTheme(next));
    };
    const doc = document as ViewTransitionDocument;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (doc.startViewTransition && !reduce) doc.startViewTransition(apply);
    else apply();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle colour theme"
      title="Toggle colour theme"
      className="group inline-flex size-11 items-center justify-center rounded-full border border-line text-muted transition-colors duration-200 hover:border-line-strong hover:text-fg"
    >
      <Sun aria-hidden className="size-[17px] stroke-[1.6] dark:hidden" />
      <Moon aria-hidden className="hidden size-[17px] stroke-[1.6] dark:block" />
    </button>
  );
}
