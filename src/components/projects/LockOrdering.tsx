"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type Mode = "unordered" | "ordered";

interface Event {
  a: string;
  b: string;
  tone?: "wait" | "fail" | "ok";
}

/** Two transfers in opposite directions between the same two accounts. */
const timelines: Record<Mode, { events: Event[]; outcome: string; tone: "fail" | "ok" }> = {
  unordered: {
    events: [
      { a: "lock account 7", b: "lock account 3" },
      { a: "wait for 3 …", b: "wait for 7 …", tone: "wait" },
      { a: "deadlock", b: "deadlock", tone: "fail" },
    ],
    outcome:
      "Each transaction holds the lock the other one needs. The database must abort one of them — a deadlock.",
    tone: "fail",
  },
  ordered: {
    events: [
      { a: "lock account 3", b: "wait for 3 …", tone: "wait" },
      { a: "lock account 7 · apply", b: "wait for 3 …", tone: "wait" },
      { a: "commit · release", b: "lock 3 → lock 7 · apply", tone: "ok" },
    ],
    outcome:
      "Both transactions lock the lower id first, so the second simply queues behind the first. Deadlock retry handling remains as a safety net.",
    tone: "ok",
  },
};

export function LockOrdering() {
  const [mode, setMode] = useState<Mode>("ordered");
  const t = timelines[mode];

  return (
    <section aria-labelledby="lock-ordering-title" className="mt-14 border-t border-line pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-mono text-muted">Why lock order matters</p>
          <h4 id="lock-ordering-title" className="mt-2 font-display text-2xl font-medium tracking-tight">
            Two transfers, opposite directions.
          </h4>
          <p className="mt-2 max-w-[60ch] text-[15px] text-muted">
            Transfer A moves money from account 7 to 3. Transfer B moves money from 3 to 7 — at the same moment.
          </p>
        </div>
        <div role="radiogroup" aria-label="Locking strategy" className="inline-flex rounded-full border border-line p-1">
          {(["unordered", "ordered"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => setMode(m)}
              className={cn(
                "min-h-9 rounded-full px-4 text-[13px] transition-colors duration-200",
                mode === m ? "bg-fg text-bg" : "text-muted hover:text-fg",
              )}
            >
              {m === "unordered" ? "Lock in request order" : "Lock in id order"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-y-2 text-left">
          <caption className="sr-only">Timeline of two concurrent transfers</caption>
          <thead>
            <tr className="label-mono !text-[10.5px] text-muted">
              <th scope="col" className="w-16 pb-1 font-normal">Time</th>
              <th scope="col" className="pb-1 font-normal">Transfer A · 7 → 3</th>
              <th scope="col" className="pb-1 font-normal">Transfer B · 3 → 7</th>
            </tr>
          </thead>
          <tbody key={mode}>
            {t.events.map((e, i) => (
              <tr key={i} className="enter-rise" style={{ ["--d" as string]: `${i * 120}ms` }}>
                <th scope="row" className="font-mono text-[12px] font-normal text-muted">t{i + 1}</th>
                {[e.a, e.b].map((cell, j) => (
                  <td key={j} className="pr-2">
                    <span
                      className={cn(
                        "block rounded-md border px-3 py-2 font-mono text-[12.5px]",
                        e.tone === "fail" && "border-fg/40 bg-surface-2 text-fg line-through decoration-fg/40",
                        e.tone === "wait" && cell.startsWith("wait") && "border-dashed border-line-strong text-muted",
                        e.tone === "ok" && "border-accent/50 text-fg",
                        (!e.tone || (e.tone === "wait" && !cell.startsWith("wait"))) && "border-line bg-surface text-fg",
                      )}
                    >
                      {cell}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={cn("mt-4 max-w-[68ch] text-[15px] leading-relaxed", t.tone === "ok" ? "text-fg" : "text-muted")}>
        <span className={cn("label-mono mr-2", t.tone === "ok" ? "text-accent" : "text-fg")}>
          {t.tone === "ok" ? "Result: serialized" : "Result: deadlock"}
        </span>
        {t.outcome}
      </p>
    </section>
  );
}
