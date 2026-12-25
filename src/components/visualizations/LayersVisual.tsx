"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const layers = [
  { id: "http", label: "HTTP & routing", body: "Authentication, rate limits and the shape of requests. No business rules here." },
  { id: "input", label: "Validation", body: "Reject malformed input before it costs a transaction or a lock." },
  { id: "domain", label: "Domain services", body: "Business rules and orchestration — the part most likely to change." },
  { id: "data", label: "Data access", body: "Queries, transactions and locking, kept in one predictable place." },
  { id: "db", label: "Database", body: "Constraints, indexes and durability: the last line of defence for invariants." },
] as const;

export function LayersVisual() {
  const [active, setActive] = useState<string>("domain");
  const current = layers.find((l) => l.id === active) ?? layers[2];

  return (
    <div>
      <p className="label-mono !text-[10.5px] text-muted">Responsibilities by layer — select one</p>
      <ol className="mt-5 space-y-1.5" aria-label="Architecture layers">
        {layers.map((l, i) => {
          const on = l.id === active;
          return (
            <li key={l.id} style={{ paddingLeft: `${i * 14}px` }}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setActive(l.id)}
                onPointerEnter={() => setActive(l.id)}
                onFocus={() => setActive(l.id)}
                className={cn(
                  "flex min-h-11 w-full items-center justify-between rounded-lg border px-4 text-left transition-[border-color,background-color] duration-200",
                  on ? "border-accent bg-surface" : "border-line bg-surface/40 hover:border-line-strong",
                )}
              >
                <span className="flex items-center gap-3">
                  <span className={cn("font-mono text-[10.5px]", on ? "text-accent" : "text-muted")}>L{i + 1}</span>
                  <span className={cn("text-[14px]", on ? "text-fg" : "text-muted")}>{l.label}</span>
                </span>
                <span aria-hidden className={cn("h-px w-8 transition-colors", on ? "bg-accent" : "bg-line-strong")} />
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 min-h-[3em] text-[14px] text-muted" aria-live="polite">
        <span className="text-fg">{current.label}:</span> {current.body}
      </p>
    </div>
  );
}
