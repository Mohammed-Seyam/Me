import type { EngineeringDecision as Decision } from "@/types";

const fields: { key: keyof Omit<Decision, "id" | "problem">; label: string }[] = [
  { key: "risk", label: "Risk" },
  { key: "decision", label: "Decision" },
  { key: "why", label: "Why it matters" },
];

export function EngineeringDecision({ decision, index }: { decision: Decision; index: number }) {
  return (
    <article className="grid gap-5 border-t border-line py-7 md:grid-cols-12 md:gap-8" aria-labelledby={`decision-${decision.id}`}>
      <div className="md:col-span-4">
        <p className="label-mono text-muted">
          <span className="text-accent">D{String(index + 1).padStart(2, "0")}</span> · Problem
        </p>
        <h4 id={`decision-${decision.id}`} className="mt-2 font-display text-xl font-medium tracking-tight">
          {decision.problem}
        </h4>
      </div>
      <dl className="grid gap-5 sm:grid-cols-3 md:col-span-8">
        {fields.map((f) => (
          <div key={f.key}>
            <dt className={"label-mono !text-[10.5px] " + (f.key === "decision" ? "text-accent" : "text-muted")}>{f.label}</dt>
            <dd className={"mt-2 text-[15px] leading-relaxed " + (f.key === "decision" ? "text-fg" : "text-muted")}>
              {decision[f.key]}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
