"use client";

import { useState } from "react";
import { Segmented } from "@/components/ui/Segmented";
import { cn } from "@/lib/utils";

type Outcome = "commit" | "rollback";

const nodes = [
  { id: "request", label: "REQUEST", x: 58, y: 100 },
  { id: "validation", label: "VALIDATION", x: 182, y: 100 },
  { id: "transaction", label: "TRANSACTION", x: 316, y: 100 },
  { id: "commit", label: "COMMIT", x: 456, y: 50 },
  { id: "rollback", label: "ROLLBACK", x: 456, y: 150 },
] as const;

export function IntegrityVisual() {
  const [outcome, setOutcome] = useState<Outcome>("commit");
  const active = new Set<string>(["request", "validation", "transaction", outcome]);
  const branch = (to: Outcome) =>
    to === "commit" ? "M368,100 C400,100 404,50 412,50" : "M368,100 C400,100 404,150 412,150";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="label-mono !text-[10.5px] text-muted">Transaction state</p>
        <Segmented
          label="Transaction outcome"
          value={outcome}
          onChange={setOutcome}
          options={[
            { value: "commit", label: "Everything succeeds" },
            { value: "rollback", label: "A step fails" },
          ]}
        />
      </div>
      <svg viewBox="0 0 520 200" className="mt-5 h-auto w-full" role="img" aria-label={`Request, validation, transaction, then ${outcome}`}>
        <defs>
          <marker id="iv-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,0 L8,4 L0,8 z" className="fill-accent" />
          </marker>
        </defs>
        <rect x="262" y="20" width="244" height="160" rx="10" fill="none" className="stroke-line" strokeDasharray="3 5" />
        <text x="272" y="38" className="fill-muted font-mono text-[9px] tracking-[0.14em]">ATOMIC BOUNDARY</text>
        <path d="M104,100 L136,100" className="stroke-accent" strokeWidth="1.4" markerEnd="url(#iv-arrow)" />
        <path d="M228,100 L262,100" className="stroke-accent" strokeWidth="1.4" markerEnd="url(#iv-arrow)" />
        {(["commit", "rollback"] as const).map((o) => (
          <path
            key={o}
            d={branch(o)}
            fill="none"
            strokeWidth={o === outcome ? 1.4 : 1}
            className={o === outcome ? "stroke-accent" : "stroke-line-strong opacity-60"}
            strokeDasharray={o === outcome ? undefined : "3 4"}
            markerEnd={o === outcome ? "url(#iv-arrow)" : undefined}
          />
        ))}
        {nodes.map((n) => {
          const on = active.has(n.id);
          return (
            <g key={n.id} className={cn(!on && "opacity-40")}>
              <rect
                x={n.x - 46}
                y={n.y - 15}
                width="92"
                height="30"
                rx="6"
                className={on ? "fill-surface stroke-accent" : "fill-surface stroke-line-strong"}
              />
              <text x={n.x} y={n.y + 3.5} textAnchor="middle" className={cn("font-mono text-[9.5px] tracking-[0.08em]", on ? "fill-fg" : "fill-muted")}>
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mt-3 text-[14px] text-muted" aria-live="polite">
        {outcome === "commit"
          ? "All writes become visible together, at the moment of commit."
          : "Nothing partial survives — the data returns to its state before the transaction began."}
      </p>
    </div>
  );
}
