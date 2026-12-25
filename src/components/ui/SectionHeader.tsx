import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

export function SectionHeader({
  index,
  label,
  title,
  intro,
  id,
  className,
}: {
  index: string;
  label: string;
  title: string;
  intro?: string;
  id: string;
  className?: string;
}) {
  return (
    <Reveal className={cn("grid gap-6 md:grid-cols-12 md:gap-8", className)}>
      <p className="label-mono flex items-center gap-3 text-muted md:col-span-3 md:pt-3">
        <span className="text-accent">{index}</span>
        <span aria-hidden className="h-px w-6 bg-line-strong" />
        {label}
      </p>
      <div className="md:col-span-9">
        <h2
          id={id}
          className="max-w-[18ch] font-display text-[clamp(2rem,4.6vw,3rem)] font-medium leading-[1.06] tracking-[-0.025em] text-balance"
        >
          {title}
        </h2>
        {intro && <p className="mt-5 max-w-[60ch] text-[1.0625rem] leading-relaxed text-muted text-pretty">{intro}</p>}
      </div>
    </Reveal>
  );
}
