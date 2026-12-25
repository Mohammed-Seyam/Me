"use client";

/** Rendered on the client so the year never goes stale in a static build. */
export function CurrentYear() {
  return <span suppressHydrationWarning>{new Date().getFullYear()}</span>;
}
