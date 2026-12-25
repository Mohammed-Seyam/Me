"use client";

import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { SystemExperience } from "@/components/system/SystemExperience";
import { ArchitectureDiagram } from "@/components/visualizations/ArchitectureDiagram";
import { ArchitectureList } from "@/components/visualizations/ArchitectureList";
import type { ArchitectureModel, NodeKind } from "@/types";
import { cn } from "@/lib/utils";

const kindLabel: Record<NodeKind, string> = {
  client: "Client",
  service: "Component",
  guard: "Boundary check",
  data: "Data store",
  async: "Asynchronous",
};

type View = "model" | "diagram";

/**
 * Architecture tab of the explorer. The guided 3D model fills the whole tab;
 * the flat diagram remains available as an alternative reading of the same
 * architecture model.
 */
export function LedgerlineArchitecture({ model }: { model: ArchitectureModel }) {
  const [view, setView] = useState<View>("model");

  return (
    <div className="absolute inset-0">
      {view === "model" ? (
        <SystemExperience />
      ) : (
        <div className="absolute inset-0 overflow-y-auto overscroll-contain">
          <div className="container-page py-10 pt-20 sm:py-14 sm:pt-20">
            <DiagramView model={model} />
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute right-3 top-3 z-20 flex flex-col items-end gap-2 sm:right-5 sm:top-5">
        <div role="radiogroup" aria-label="Visualization" className="arch-glass pointer-events-auto inline-flex rounded-full p-1">
          {(["model", "diagram"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={view === v}
              onClick={() => setView(v)}
              className={cn(
                "min-h-9 rounded-full px-4 text-[13px] transition-colors duration-200",
                view === v ? "bg-fg text-bg" : "text-muted hover:text-fg",
              )}
            >
              {v === "model" ? "3D model" : "Diagram"}
            </button>
          ))}
        </div>
        <p className="label-mono hidden !text-[9px] text-muted/80 sm:block">Conceptual view, not a 1:1 map of the codebase</p>
      </div>
    </div>
  );
}

function DiagramView({ model }: { model: ArchitectureModel }) {
  const [selected, setSelected] = useState<string | null>(null);
  const select = (id: string) => setSelected(id === selected ? null : id);
  const node = model.nodes.find((n) => n.id === selected) ?? null;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div className="hidden rounded-xl border border-line bg-surface-2/50 p-4 md:block lg:p-6">
          <ArchitectureDiagram
            model={model}
            selectedId={selected}
            onSelect={select}
            label="Ledgerline simplified architecture. Each component is a button; select one to see what it does."
          />
        </div>
        <div className="md:hidden">
          <ArchitectureList model={model} selectedId={selected} onSelect={select} />
        </div>
      </div>
      <aside aria-live="polite" className="lg:col-span-4">
        <div className="rounded-xl border border-line bg-surface p-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={node?.id ?? "none"}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {node ? (
                <>
                  <p className="label-mono text-accent">{kindLabel[node.kind]}</p>
                  <h4 className="mt-3 font-display text-2xl font-medium tracking-tight">{node.label}</h4>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{node.description}</p>
                  <ul className="mt-5 space-y-2 border-t border-line pt-5">
                    {node.details.map((d) => (
                      <li key={d} className="flex gap-3 text-sm">
                        <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
                        {d}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="mt-5 inline-flex min-h-9 items-center gap-2 text-[13px] text-muted hover:text-fg"
                  >
                    <RotateCcw aria-hidden className="size-3.5" /> Reset
                  </button>
                </>
              ) : (
                <>
                  <p className="label-mono text-muted">Inspector</p>
                  <h4 className="mt-3 font-display text-2xl font-medium tracking-tight">Select a component</h4>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">
                    Hover to trace connections, then select a component to see its responsibility in a transfer.
                  </p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </aside>
    </div>
  );
}
