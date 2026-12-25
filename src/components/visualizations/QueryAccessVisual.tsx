"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import { Segmented } from "@/components/ui/Segmented";
import { cn } from "@/lib/utils";

type Mode = "scan" | "index";

const COLS = 8;
const ROWS = 5;
const MATCHES = new Set([19, 20]);

/** Illustrative access patterns. Shapes, not measurements. */
export function QueryAccessVisual() {
  const [mode, setMode] = useState<Mode>("scan");
  const cells = Array.from({ length: COLS * ROWS }, (_, i) => i);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11.5px] text-muted">
          EXPLAIN → <span className="text-fg">type: {mode === "scan" ? "ALL" : "ref"}</span>
        </p>
        <Segmented
          label="Access path"
          value={mode}
          onChange={setMode}
          options={[
            { value: "scan", label: "Full table scan" },
            { value: "index", label: "Index lookup" },
          ]}
        />
      </div>

      <svg key={mode} viewBox="0 0 520 210" className="mt-5 h-auto w-full" role="img" aria-label={mode === "scan" ? "Every row is read to find the matching rows" : "An index tree is traversed straight to the matching rows"}>
        {/* index tree */}
        <g className={cn(mode === "scan" && "opacity-30")}>
          <text x="10" y="16" className="fill-muted font-mono text-[9px] tracking-[0.14em]">INDEX</text>
          {[
            "M80,44 L44,104",
            "M80,44 L116,104",
            "M44,104 L22,164",
            "M44,104 L66,164",
            "M116,104 L94,164",
            "M116,104 L138,164",
          ].map((d, i) => {
            const onPath = mode === "index" && (i === 1 || i === 4);
            return (
              <path
                key={d}
                d={d}
                className={cn(onPath ? "enter-draw stroke-accent" : "stroke-line-strong")}
                strokeWidth={onPath ? 1.5 : 1}
                style={onPath ? ({ "--d": `${i * 160}ms`, "--len": 80 } as CSSProperties) : undefined}
              />
            );
          })}
          {[
            [80, 44],
            [44, 104],
            [116, 104],
            [22, 164],
            [66, 164],
            [94, 164],
            [138, 164],
          ].map(([x, y], i) => {
            const onPath = mode === "index" && (i === 0 || i === 2 || i === 5);
            return (
              <rect key={i} x={(x ?? 0) - 14} y={(y ?? 0) - 9} width="28" height="18" rx="4" className={onPath ? "fill-surface stroke-accent" : "fill-surface stroke-line-strong"} />
            );
          })}
          {mode === "index" && (
            <path d="M108,170 C180,205 250,125 312,111" fill="none" className="enter-draw stroke-accent" strokeDasharray="3 3" style={{ "--d": "650ms", "--len": 220 } as CSSProperties} />
          )}
        </g>

        {/* table rows */}
        <text x="200" y="16" className="fill-muted font-mono text-[9px] tracking-[0.14em]">TABLE ROWS</text>
        {cells.map((i) => {
          const c = i % COLS;
          const r = Math.floor(i / COLS);
          const match = MATCHES.has(i);
          const visited = mode === "scan" || match;
          return (
            <rect
              key={i}
              x={200 + c * 39}
              y={30 + r * 34}
              width="33"
              height="26"
              rx="3"
              className={cn(
                visited ? "enter-fade" : "",
                match ? "fill-accent stroke-accent" : visited ? "fill-surface-2 stroke-line-strong" : "fill-surface stroke-line",
              )}
              style={visited ? ({ "--d": `${mode === "scan" ? i * 28 : 900}ms` } as CSSProperties) : undefined}
            />
          );
        })}
      </svg>
      <p className="mt-3 text-[14px] text-muted" aria-live="polite">
        {mode === "scan"
          ? "Every row is examined to find two matches. Fine for small tables — costly as they grow."
          : "The tree narrows the search before any row is read. The index itself must be maintained on every write."}
      </p>
      <p className="label-mono mt-2 !text-[10px] text-muted">Illustrative — access patterns, not measurements</p>
    </div>
  );
}
