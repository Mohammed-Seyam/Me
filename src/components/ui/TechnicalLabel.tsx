import { cn } from "@/lib/utils";

export function TechnicalLabel({
  children,
  className,
  as: Tag = "p",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "p" | "span" | "div" | "dt";
}) {
  return <Tag className={cn("label-mono text-muted", className)}>{children}</Tag>;
}
