"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { ArchitectureDiagram } from "@/components/visualizations/ArchitectureDiagram";
import { ArchitectureList } from "@/components/visualizations/ArchitectureList";
import type { ArchitectureModel, FlowStep } from "@/types";
import { cn } from "@/lib/utils";
import { LockOrdering } from "./LockOrdering";

const STEP_MS = 2600;

export function TransactionFlow({ steps, model }: { steps: FlowStep[]; model: ArchitectureModel }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = steps[index] ?? steps[0];
  const last = steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => {
      if (index >= last) setPlaying(false);
      else setIndex((i) => i + 1);
    }, STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, index, last]);

  if (!step) return null;

  const go = (i: number) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(last, i)));
  };

  const togglePlay = () => {
    if (!playing && index >= last) setIndex(0);
    setPlaying((p) => !p);
  };

  return (
    <div>
      <p className="max-w-[68ch] text-[15px] leading-relaxed text-muted">
        An explanatory walk-through of a money transfer, based on the documented implementation. It shows the
        responsibilities involved — not a claim that every code path executes in exactly this order.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Flow controls">
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous step" className="ctl">
          <ChevronLeft aria-hidden className="size-4" />
        </button>
        <button type="button" onClick={togglePlay} aria-pressed={playing} className="ctl gap-2 px-4">
          {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
          <span className="text-[13px]">{playing ? "Pause" : "Play sequence"}</span>
        </button>
        <button type="button" onClick={() => go(index + 1)} disabled={index === last} aria-label="Next step" className="ctl">
          <ChevronRight aria-hidden className="size-4" />
        </button>
        <button type="button" onClick={() => go(0)} disabled={index === 0 && !playing} className="ctl gap-2 px-4">
          <RotateCcw aria-hidden className="size-3.5" />
          <span className="text-[13px]">Reset</span>
        </button>
        <span className="ml-auto font-mono text-[12px] text-muted" aria-live="polite">
          Step {String(index + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
        </span>
      </div>
      <div className="mt-3 h-px w-full bg-line" aria-hidden>
        <div
          className="h-px bg-accent transition-[width] duration-500 ease-out-soft"
          style={{ width: `${((index + 1) / steps.length) * 100}%` }}
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <ol className="space-y-1 lg:col-span-4" aria-label="Transfer steps">
          {steps.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === index ? "step" : undefined}
                className={cn(
                  "group flex min-h-11 w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-200",
                  i === index ? "bg-surface text-fg ring-1 ring-accent/50" : "text-muted hover:bg-surface/60 hover:text-fg",
                )}
              >
                <span className={cn("mt-0.5 font-mono text-[11px]", i === index ? "text-accent" : i < index ? "text-fg/60" : "")}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[14px] leading-snug">{s.title}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="lg:col-span-8">
          <div className="rounded-xl border border-line bg-surface p-6 sm:p-8" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="label-mono text-accent">Step {String(index + 1).padStart(2, "0")}</p>
                <h4 className="mt-3 font-display text-2xl font-medium tracking-tight">{step.title}</h4>
                <p className="mt-1 text-[15px] text-fg/80">{step.summary}</p>
                <p className="mt-4 max-w-[62ch] text-[15px] leading-relaxed text-muted">{step.detail}</p>
                {step.snippet && (
                  <figure className="mt-5">
                    <pre className="overflow-x-auto rounded-lg border border-line bg-surface-2 p-4 font-mono text-[12.5px] leading-relaxed text-fg/90">
                      <code>{step.snippet}</code>
                    </pre>
                    <figcaption className="label-mono mt-2 !text-[10px] text-muted">Illustrative — not copied from the repository</figcaption>
                  </figure>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 hidden rounded-xl border border-line bg-surface-2/50 p-4 md:block lg:p-6">
            <p className="label-mono mb-3 !text-[10.5px] text-muted">Components involved — highlighted</p>
            <ArchitectureDiagram
              model={model}
              highlightIds={step.nodes}
              interactive={false}
              label={`Components involved in step ${index + 1}: ${step.nodes.join(", ")}`}
            />
          </div>
          <div className="mt-6 md:hidden">
            <p className="label-mono mb-3 !text-[10.5px] text-muted">Components involved — highlighted</p>
            <ArchitectureList model={model} highlightIds={step.nodes} />
          </div>
        </div>
      </div>

      <LockOrdering />
    </div>
  );
}
