import type { CSSProperties } from "react";

/**
 * A deliberately generic backend: four layers, a few components and one
 * highlighted request path. It is an illustration of how the developer thinks
 * about systems — not a diagram of a specific project.
 */

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const draw = (ms: number, len: number) => ({ "--d": `${ms}ms`, "--len": len }) as CSSProperties;

const bands = [
  { y: 20, label: "API", tag: "L1" },
  { y: 140, label: "APPLICATION", tag: "L2" },
  { y: 260, label: "TRANSACTION ENGINE", tag: "L3" },
  { y: 380, label: "DATA LAYER", tag: "L4" },
];

type Node = { x: number; y: number; label: string; active?: boolean };
const nodes: Node[] = [
  { x: 140, y: 76, label: "HTTP · JSON", active: true },
  { x: 330, y: 76, label: "AUTH" },
  { x: 100, y: 196, label: "ROUTES" },
  { x: 230, y: 196, label: "VALIDATE", active: true },
  { x: 360, y: 196, label: "RATE LIMIT" },
  { x: 100, y: 316, label: "BEGIN" },
  { x: 230, y: 316, label: "LOCK ROWS", active: true },
  { x: 360, y: 316, label: "COMMIT" },
  { x: 100, y: 446, label: "QUEUE" },
  { x: 360, y: 446, label: "INDEX" },
];

const muted = [
  { d: "M330,90 C330,136 230,136 230,182", len: 160 },
  { d: "M148,196 L182,196", len: 40 },
  { d: "M278,196 L312,196", len: 40 },
  { d: "M148,316 L182,316", len: 40 },
  { d: "M278,316 L312,316", len: 40 },
  { d: "M360,330 L360,432", len: 110 },
];
const activePath = "M140,90 C140,136 230,136 230,182 L230,210 L230,302 L230,330 L230,418";

export function HeroDiagram() {
  return (
    <figure className="relative">
      <svg
        viewBox="0 0 460 520"
        className="h-auto w-full"
        role="img"
        aria-labelledby="hero-fig-title hero-fig-desc"
      >
        <title id="hero-fig-title">Simplified backend architecture</title>
        <desc id="hero-fig-desc">
          Four layers — API, application, transaction engine and data layer — with a highlighted request path
          from HTTP through validation and row locking into the relational store.
        </desc>
        <defs>
          <marker id="hero-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L8,4 L0,8 z" className="fill-accent" />
          </marker>
        </defs>

        {bands.map((b, i) => (
          <g key={b.label} className="enter-fade" style={d(450 + i * 90)}>
            <rect x="0.5" y={b.y} width="459" height="104" rx="10" className="fill-surface/55 stroke-line" />
            <text x="16" y={b.y + 22} className="fill-muted font-mono text-[10px] tracking-[0.14em]">
              {b.tag} — {b.label}
            </text>
          </g>
        ))}

        {muted.map((p, i) => (
          <path
            key={p.d}
            d={p.d}
            fill="none"
            className="enter-draw stroke-line-strong"
            strokeWidth="1"
            style={draw(800 + i * 40, p.len)}
          />
        ))}
        <path d="M100,330 L100,432" fill="none" className="enter-fade stroke-line-strong" strokeDasharray="3 4" style={d(1000)} />

        {/* Active request path */}
        <path
          d={activePath}
          fill="none"
          className="enter-draw stroke-accent"
          strokeWidth="1.5"
          markerEnd="url(#hero-arrow)"
          style={draw(850, 420)}
        />
        <path d={activePath} fill="none" className="flow-dash stroke-accent/70" strokeWidth="1.5" strokeDasharray="2 10" />

        {nodes.map((n, i) => (
          <g key={n.label} className="enter-rise" style={d(600 + i * 55)}>
            <rect
              x={n.x - 48}
              y={n.y - 14}
              width="96"
              height="28"
              rx="5"
              className={n.active ? "fill-surface stroke-accent" : "fill-surface stroke-line-strong"}
            />
            <text
              x={n.x}
              y={n.y + 3.5}
              textAnchor="middle"
              className={`font-mono text-[9.5px] tracking-[0.1em] ${n.active ? "fill-fg" : "fill-muted"}`}
            >
              {n.label}
            </text>
          </g>
        ))}

        {/* Relational store */}
        <g className="enter-rise" style={d(1150)}>
          <path d="M186,426 L186,466 A44,8 0 0 0 274,466 L274,426" className="fill-surface stroke-accent" />
          <ellipse cx="230" cy="426" rx="44" ry="8" className="fill-surface stroke-accent" />
          <text x="230" y="452" textAnchor="middle" className="fill-fg font-mono text-[9.5px] tracking-[0.1em]">
            STORE
          </text>
          <circle cx="282" cy="414" r="3" className="fill-accent" />
          <circle cx="282" cy="414" r="3" className="pulse-ring fill-accent" />
        </g>
      </svg>
      <figcaption className="label-mono mt-4 flex items-center gap-3 !text-[10.5px] text-muted">
        <span className="shrink-0 whitespace-nowrap text-accent">FIG. 01</span> A simplified backend — an illustration, not a specific system
      </figcaption>
    </figure>
  );
}

/** Compact, text-first version for small screens. */
export function HeroDiagramCompact() {
  const rows = [
    { label: "API", items: ["HTTP · JSON", "AUTH"] },
    { label: "APPLICATION", items: ["ROUTES", "VALIDATE"] },
    { label: "TRANSACTION ENGINE", items: ["BEGIN", "LOCK ROWS", "COMMIT"] },
    { label: "DATA LAYER", items: ["STORE", "INDEX"] },
  ];
  return (
    <figure aria-label="Simplified backend architecture: API, application, transaction engine, data layer">
      <ol className="relative space-y-2">
        <span aria-hidden className="absolute bottom-4 left-[11px] top-4 w-px bg-accent/50" />
        {rows.map((r, i) => (
          <li key={r.label} className="enter-rise relative flex items-center gap-4" style={d(450 + i * 90)}>
            <span className="relative z-10 inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-accent/60 bg-bg font-mono text-[10px] text-accent">
              {i + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface/60 px-3 py-2.5">
              <span className="label-mono !text-[10.5px] text-fg">{r.label}</span>
              <span className="font-mono text-[10.5px] tracking-wide text-muted">{r.items.join(" · ")}</span>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}
