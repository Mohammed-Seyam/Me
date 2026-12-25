import type { Status } from "@/types";
import { cn } from "@/lib/utils";

const styles: Record<Status, string> = {
  BUILT: "border-accent/45 text-accent",
  "IN PROGRESS": "border-line-strong text-fg",
  PLANNED: "border-dashed border-line-strong text-muted",
  EXPERIMENTAL: "border-line-strong text-muted",
};

/** Status is conveyed by text, not colour alone. */
export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        "label-mono inline-flex items-center gap-2 rounded-full border px-2.5 py-1 !text-[10.5px]",
        styles[status],
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          status === "BUILT" && "bg-accent",
          status === "IN PROGRESS" && "bg-fg/70",
          (status === "PLANNED" || status === "EXPERIMENTAL") && "border border-muted",
        )}
      />
      {status}
    </span>
  );
}
