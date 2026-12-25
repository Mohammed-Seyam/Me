"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { Experiment } from "@/types";
import { cn } from "@/lib/utils";

function ExperimentCard({ exp }: { exp: Experiment }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const hasResults = Boolean(exp.results?.length);

  return (
    <article className="flex flex-col rounded-2xl border border-line bg-surface" aria-labelledby={`${panelId}-title`}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-4">
        <p className="font-mono text-[12px] text-muted">
          EXP—<span className="text-fg">{exp.index}</span> <span className="mx-1.5 text-line-strong">/</span> {exp.category}
        </p>
        <StatusBadge status={exp.status} />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 id={`${panelId}-title`} className="font-display text-xl font-medium tracking-tight">
          {exp.title}
        </h3>
        <p className="mt-3 font-display text-[1.125rem] leading-snug text-fg/85 text-pretty">“{exp.question}”</p>

        <div className="mt-6">
          <p className="label-mono !text-[10.5px] text-muted">Results</p>
          {hasResults ? (
            <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
              {exp.results?.map((r) => (
                <div key={r.label} className="bg-surface p-3">
                  <dt className="text-[12px] text-muted">{r.label}</dt>
                  <dd className="mt-1 font-mono text-[15px]">
                    {r.value}
                    {r.unit && <span className="ml-1 text-muted">{r.unit}</span>}
                  </dd>
                  {r.context && <dd className="mt-1 text-[11.5px] text-muted">{r.context}</dd>}
                </div>
              ))}
            </dl>
          ) : (
            <div className="mt-3 rounded-lg border border-dashed border-line-strong px-4 py-5">
              <p className="font-mono text-[12px] text-muted">— no measurements recorded yet —</p>
              <p className="mt-1.5 text-[13.5px] text-muted">Results will appear here once the experiment has been run.</p>
            </div>
          )}
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="mt-6 flex min-h-11 items-center justify-between border-t border-line pt-4 text-left text-sm text-fg"
        >
          Method & metrics
          <ChevronDown aria-hidden className={cn("size-4 text-muted transition-transform duration-200", open && "rotate-180")} />
        </button>
        <div id={panelId} hidden={!open} className="pt-3">
          <ol className="space-y-2">
            {exp.approach.map((a, i) => (
              <li key={a} className="flex gap-3 text-[14px] leading-relaxed text-muted">
                <span className="font-mono text-[11px] leading-6 text-accent">{i + 1}</span>
                {a}
              </li>
            ))}
          </ol>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="label-mono !text-[10.5px] text-muted">Tools</dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {exp.tools.map((t) => (
                  <span key={t} className="rounded border border-line px-2 py-0.5 font-mono text-[11.5px]">
                    {t}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="label-mono !text-[10.5px] text-muted">To measure</dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {exp.metrics.map((m) => (
                  <span key={m} className="rounded border border-dashed border-line-strong px-2 py-0.5 font-mono text-[11.5px] text-muted">
                    {m}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </article>
  );
}

export function LabNotebook({ experiments }: { experiments: Experiment[] }) {
  const categories = ["All", ...Array.from(new Set(experiments.map((e) => e.category)))];
  const [filter, setFilter] = useState("All");
  const visible = filter === "All" ? experiments : experiments.filter((e) => e.category === filter);

  if (experiments.length === 0) {
    return <p className="text-muted">No experiments have been logged yet.</p>;
  }

  return (
    <div>
      <div role="group" aria-label="Filter experiments by category" className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
            className={cn(
              "min-h-10 rounded-full border px-4 text-[13px] transition-colors duration-200",
              filter === c ? "border-fg bg-fg text-bg" : "border-line text-muted hover:border-line-strong hover:text-fg",
            )}
          >
            {c}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {visible.length} of {experiments.length} experiments
      </p>
      <div className="mt-8 grid items-start gap-5 md:grid-cols-2">
        {visible.map((e) => (
          <ExperimentCard key={e.id} exp={e} />
        ))}
      </div>
    </div>
  );
}
