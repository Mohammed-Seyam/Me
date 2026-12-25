import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn, external } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "group inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium " +
  "transition-[background-color,border-color,color,transform,box-shadow] duration-200 ease-out-soft " +
  "active:translate-y-px disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45";

const variants: Record<Variant, string> = {
  primary: "bg-fg text-bg hover:bg-fg/88",
  secondary: "border border-line-strong text-fg hover:border-fg/50 hover:bg-surface",
  ghost: "px-3 text-muted hover:text-fg",
};

type Icon = "arrow" | "external" | "none";

function TrailingIcon({ icon }: { icon: Icon }) {
  if (icon === "none") return null;
  const cls = "size-4 stroke-[1.75] transition-transform duration-200 ease-out-soft";
  return icon === "external" ? (
    <ArrowUpRight aria-hidden className={cn(cls, "group-hover:-translate-y-0.5 group-hover:translate-x-0.5")} />
  ) : (
    <ArrowRight aria-hidden className={cn(cls, "group-hover:translate-x-1")} />
  );
}

interface CommonProps {
  variant?: Variant;
  icon?: Icon;
  leading?: ReactNode;
  className?: string;
  children: ReactNode;
}

type LinkProps = CommonProps &
  Omit<ComponentPropsWithoutRef<"a">, "className" | "children"> & { href: string; newTab?: boolean };

type NativeButtonProps = CommonProps &
  Omit<ComponentPropsWithoutRef<"button">, "className" | "children"> & { href?: undefined };

/** Link styled as a button. External links open in a new tab with safe rel. */
export function ButtonLink({ variant = "primary", icon = "arrow", leading, className, children, newTab, ...rest }: LinkProps) {
  return (
    <a {...rest} {...(newTab ? external : {})} className={cn(base, variants[variant], className)}>
      {leading}
      {children}
      {newTab && <span className="sr-only">(opens in a new tab)</span>}
      <TrailingIcon icon={icon} />
    </a>
  );
}

export function Button({ variant = "primary", icon = "none", leading, className, children, type = "button", ...rest }: NativeButtonProps) {
  return (
    <button type={type} {...rest} className={cn(base, variants[variant], className)}>
      {leading}
      {children}
      <TrailingIcon icon={icon} />
    </button>
  );
}
