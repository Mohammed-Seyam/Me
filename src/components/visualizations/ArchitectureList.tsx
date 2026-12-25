"use client";

import type { ArchitectureModel } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Vertical, tap-friendly rendering of the same architecture model. Used on
 * small screens and as a text alternative to the SVG / 3D views.
 */
export function ArchitectureList({
  model,
  selectedId,
  highlightIds,
  onSelect,
}: {
  model: ArchitectureModel;
  selectedId?: string | null;
  highlightIds?: readonly string[] | null;
  onSelect?: (id: string) => void;
}) {
  const highlight = highlightIds ? new Set(highlightIds) : null;
  return (
    <ol className="relative space-y-3" aria-label="Architecture layers">
      <span aria-hidden className="absolute bottom-5 left-[7px] top-5 w-px bg-line-strong" />
      {model.layers.map((layer) => {
        const nodes = model.nodes.filter((n) => n.layer === layer.id);
        const layerActive = nodes.some((n) => n.id === selectedId || highlight?.has(n.id));
        return (
          <li key={layer.id} className="relative pl-7">
            <span
              aria-hidden
              className={cn(
                "absolute left-0 top-3 size-[15px] rounded-full border bg-bg",
                layerActive ? "border-accent" : "border-line-strong",
              )}
            >
              {layerActive && <span className="absolute inset-[3.5px] rounded-full bg-accent" />}
            </span>
            <p className="label-mono !text-[10.5px] text-muted">{layer.label}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {nodes.map((n) => {
                const active = n.id === selectedId || highlight?.has(n.id);
                return onSelect ? (
                  <button
                    key={n.id}
                    type="button"
                    aria-pressed={n.id === selectedId}
                    onClick={() => onSelect(n.id)}
                    className={cn(
                      "min-h-11 rounded-lg border px-3 py-2 text-left transition-colors duration-200",
                      active ? "border-accent bg-surface-2" : "border-line bg-surface hover:border-line-strong",
                    )}
                  >
                    <span className="block font-mono text-[11.5px] tracking-wide text-fg">{n.label}</span>
                    <span className="block font-mono text-[10.5px] text-muted">{n.sublabel}</span>
                  </button>
                ) : (
                  <span
                    key={n.id}
                    className={cn(
                      "rounded-lg border px-3 py-2",
                      active ? "border-accent bg-surface-2" : "border-line bg-surface opacity-60",
                    )}
                  >
                    <span className="block font-mono text-[11.5px] tracking-wide text-fg">{n.label}</span>
                    <span className="sr-only">{active ? " (involved in this step)" : ""}</span>
                  </span>
                );
              })}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
