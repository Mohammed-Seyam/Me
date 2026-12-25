"use client";

import { Database } from "lucide-react";
import { useMemo, useState, type KeyboardEvent } from "react";
import type { ArchEdge, ArchNode, ArchitectureModel } from "@/types";
import { cn } from "@/lib/utils";

interface Props {
  model: ArchitectureModel;
  selectedId?: string | null;
  /** When set (e.g. by a flow step), these nodes form the active path. */
  highlightIds?: readonly string[] | null;
  onSelect?: (id: string) => void;
  /** Static diagrams are not focusable (used when a list is the control). */
  interactive?: boolean;
  className?: string;
  label: string;
}

function edgePath(a: ArchNode, b: ArchNode, w: number, h: number): string {
  if (Math.abs(a.y - b.y) < 1) {
    const dir = b.x > a.x ? 1 : -1;
    return `M${a.x + (dir * w) / 2},${a.y} L${b.x - (dir * w) / 2 - dir * 4},${b.y}`;
  }
  const y1 = a.y + h / 2;
  const y2 = b.y - h / 2 - 4;
  const my = (y1 + y2) / 2;
  if (Math.abs(a.x - b.x) < 1) return `M${a.x},${y1} L${b.x},${y2}`;
  return `M${a.x},${y1} C${a.x},${my} ${b.x},${my} ${b.x},${y2}`;
}

/**
 * SVG architecture diagram. Nodes are focusable buttons; hovering or
 * selecting a node highlights its direct connections.
 */
export function ArchitectureDiagram({
  model,
  selectedId = null,
  highlightIds = null,
  onSelect,
  interactive = true,
  className,
  label,
}: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const { nodeWidth: w, nodeHeight: h } = model;
  const byId = useMemo(() => new Map(model.nodes.map((n) => [n.id, n])), [model.nodes]);

  const highlight = useMemo(() => (highlightIds ? new Set(highlightIds) : null), [highlightIds]);
  const focusId = hovered ?? selectedId;

  const isEdgeActive = (e: ArchEdge) => {
    if (highlight) return highlight.has(e.from) && highlight.has(e.to);
    return focusId !== null && (e.from === focusId || e.to === focusId);
  };
  const isNodeActive = (id: string) => {
    if (highlight) return highlight.has(id);
    if (id === focusId) return true;
    return focusId !== null && model.edges.some((e) => (e.from === focusId && e.to === id) || (e.to === focusId && e.from === id));
  };
  const anyFocus = highlight !== null || focusId !== null;

  const onKey = (e: KeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect?.(id);
    }
  };

  return (
    <svg
      viewBox={`0 0 ${model.width} ${model.height}`}
      className={cn("h-auto w-full select-none", className)}
      role={interactive ? "group" : "img"}
      aria-label={label}
    >
      <defs>
        <marker id="arch-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" className="fill-line-strong" />
        </marker>
        <marker id="arch-arrow-active" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" className="fill-accent" />
        </marker>
      </defs>

      {model.layers.map((layer) => (
        <g key={layer.id} aria-hidden>
          <line x1="0" x2={model.width} y1={layer.y + h / 2 + 28} y2={layer.y + h / 2 + 28} className="stroke-line" strokeDasharray="2 6" />
          <text x="0" y={layer.y + 4} className="fill-muted font-mono text-[10px] tracking-[0.14em]">
            {layer.label}
          </text>
        </g>
      ))}

      {model.edges.map((e) => {
        const a = byId.get(e.from);
        const b = byId.get(e.to);
        if (!a || !b) return null;
        const active = isEdgeActive(e);
        const d = edgePath(a, b, w, h);
        return (
          <g key={`${e.from}-${e.to}`} aria-hidden>
            <path
              d={d}
              fill="none"
              strokeWidth={active ? 1.6 : 1}
              strokeDasharray={e.async ? "4 4" : undefined}
              markerEnd={active ? "url(#arch-arrow-active)" : "url(#arch-arrow)"}
              className={cn(active ? "stroke-accent" : "stroke-line-strong", anyFocus && !active && "opacity-50")}
            />
            {active && !e.async && (
              <path d={d} fill="none" strokeWidth={1.6} strokeDasharray="2 10" className="flow-dash stroke-bg" />
            )}
          </g>
        );
      })}

      {model.nodes.map((n) => {
        const active = isNodeActive(n.id);
        const selected = n.id === selectedId;
        const dimmed = anyFocus && !active;
        return (
          <g
            key={n.id}
            transform={`translate(${n.x - w / 2} ${n.y - h / 2})`}
            className={cn(interactive && "arch-node", dimmed && "opacity-45", "transition-opacity duration-300")}
            {...(interactive
              ? {
                  role: "button",
                  tabIndex: 0,
                  "aria-pressed": selected,
                  "aria-label": `${n.label} — ${n.sublabel}`,
                  onClick: () => onSelect?.(n.id),
                  onKeyDown: (e: KeyboardEvent<SVGGElement>) => onKey(e, n.id),
                  onPointerEnter: () => setHovered(n.id),
                  onPointerLeave: () => setHovered(null),
                  onFocus: () => setHovered(n.id),
                  onBlur: () => setHovered(null),
                }
              : { "aria-hidden": true })}
          >
            <rect
              width={w}
              height={h}
              rx={n.kind === "data" ? 10 : 6}
              strokeWidth={selected ? 1.8 : 1}
              strokeDasharray={n.kind === "async" ? "3 3" : undefined}
              className={cn(
                "arch-node-box",
                active ? "fill-surface stroke-accent" : "fill-surface stroke-line-strong",
                selected && "fill-surface-2",
              )}
            />
            {n.kind === "data" && (
              <Database x={7} y={h / 2 - 6} width={12} height={12} strokeWidth={1.6} className={active ? "text-accent" : "text-muted"} />
            )}
            <text
              x={n.kind === "data" ? w / 2 + 9 : w / 2}
              y={18}
              textAnchor="middle"
              className={cn("font-mono text-[10.5px] tracking-[0.08em]", active ? "fill-fg" : "fill-fg/85")}
            >
              {n.label.toUpperCase()}
            </text>
            <text x={n.kind === "data" ? w / 2 + 9 : w / 2} y={33} textAnchor="middle" className="fill-muted font-mono text-[9px]">
              {n.sublabel}
            </text>
            {selected && <circle cx={w - 8} cy={8} r={3} className="fill-accent" />}
          </g>
        );
      })}
    </svg>
  );
}
