/** Join class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** rel/target attributes for links that open in a new tab. */
export const external = { target: "_blank", rel: "noopener noreferrer" } as const;
