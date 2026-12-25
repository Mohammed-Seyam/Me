import { ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TechnicalLabel } from "@/components/ui/TechnicalLabel";
import { TransferGlyph } from "@/components/visualizations/TransferGlyph";
import { bankingSystem, ledgerline } from "@/config/projects";
import { external } from "@/lib/utils";
import { ExploreSystemButton } from "./ExploreSystemButton";

export function LedgerlineCard() {
  const p = ledgerline;
  return (
    <article
      aria-labelledby="ledgerline-title"
      className="group relative grid overflow-hidden rounded-2xl border border-line bg-surface transition-[border-color,transform,box-shadow] duration-300 ease-out-soft hover:-translate-y-0.5 hover:border-accent/45 md:grid-cols-12 motion-reduce:hover:translate-y-0"
    >
      <div className="flex flex-col p-6 sm:p-9 md:col-span-7 lg:p-12">
        <div className="flex flex-wrap items-center gap-3">
          <TechnicalLabel as="span" className="text-accent">
            01 · {p.category}
          </TechnicalLabel>
          <StatusBadge status={p.status} />
        </div>
        <h3
          id="ledgerline-title"
          className="mt-6 font-display text-[clamp(2rem,4vw,2.5rem)] font-medium leading-none tracking-[-0.03em]"
        >
          {p.name}
        </h3>
        <p className="mt-5 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted text-pretty">{p.summary}</p>

        <ul className="mt-7 grid max-w-lg grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-6 text-sm sm:grid-cols-3">
          {p.overview.facts.slice(0, 2).map((f) => (
            <li key={f.label}>
              <span className="block font-mono text-lg text-fg">{f.value}</span>
              <span className="text-[13px] text-muted">{f.label}</span>
            </li>
          ))}
          <li>
            <span className="block font-mono text-lg text-fg">FOR UPDATE</span>
            <span className="text-[13px] text-muted">Ordered row locks</span>
          </li>
        </ul>

        <ul aria-label="Technology" className="mt-7 flex flex-wrap gap-2">
          {p.stack.map((t) => (
            <li key={t} className="rounded-md border border-line px-2.5 py-1 font-mono text-[11.5px] text-muted">
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-9 flex flex-wrap items-center gap-3 md:mt-auto md:pt-10">
          <ExploreSystemButton />
          {p.repoUrl && (
            <a
              href={p.repoUrl}
              {...external}
              className="group/gh inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-sm font-medium transition-colors duration-200 hover:border-fg/50"
            >
              <GithubIcon className="size-4" />
              Repository
              <span className="sr-only">(opens in a new tab)</span>
              <ArrowUpRight aria-hidden className="size-4 stroke-[1.75] transition-transform duration-200 group-hover/gh:-translate-y-0.5 group-hover/gh:translate-x-0.5" />
            </a>
          )}
        </div>
      </div>

      <div className="relative flex items-center border-t border-line bg-surface-2/60 p-6 sm:p-9 md:col-span-5 md:border-l md:border-t-0">
        <div aria-hidden className="bg-grid absolute inset-0 opacity-70" />
        <div className="relative w-full">
          <TransferGlyph />
          <p className="label-mono mt-3 !text-[10px] text-muted">One transfer · one atomic unit</p>
        </div>
      </div>
    </article>
  );
}

export function BankingSystemCard() {
  const p = bankingSystem;
  const phases = [
    { label: "Database design", state: "Current stage" },
    { label: "Implementation", state: "Next" },
    { label: "Testing", state: "Later" },
  ];
  return (
    <article
      aria-labelledby="banking-title"
      className="grid gap-8 rounded-2xl border border-line bg-surface p-6 sm:p-9 md:grid-cols-12 lg:p-12"
    >
      <div className="md:col-span-7">
        <div className="flex flex-wrap items-center gap-3">
          <TechnicalLabel as="span">02 · {p.category}</TechnicalLabel>
          <StatusBadge status={p.status} />
        </div>
        <h3 id="banking-title" className="mt-6 font-display text-[clamp(1.75rem,3.4vw,2.25rem)] font-medium leading-none tracking-[-0.03em]">
          {p.name}
        </h3>
        <p className="mt-5 max-w-[52ch] leading-relaxed text-muted text-pretty">{p.summary}</p>
        <p className="mt-4 text-sm text-fg">
          {p.note} <span className="text-muted">Built collaboratively with another developer.</span>
        </p>
        {p.projectUrl && (
          <a href={p.projectUrl} {...external} className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent underline-offset-4 hover:underline">
            View project <ArrowUpRight aria-hidden className="size-4" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </div>
      <div className="md:col-span-5">
        <TechnicalLabel>Project stage</TechnicalLabel>
        <ol className="mt-4 space-y-2">
          {phases.map((ph, i) => (
            <li
              key={ph.label}
              className={
                "flex items-center justify-between rounded-lg border px-4 py-3 text-sm " +
                (i === 0 ? "border-accent/45 bg-surface-2/60" : "border-dashed border-line-strong text-muted")
              }
            >
              <span className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-muted">0{i + 1}</span>
                <span className={i === 0 ? "text-fg" : undefined}>{ph.label}</span>
              </span>
              <span className={"label-mono !text-[10px] " + (i === 0 ? "text-accent" : "text-muted")}>{ph.state}</span>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}
