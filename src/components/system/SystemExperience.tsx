"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Maximize2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { Component, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArchitectureDiagram } from "@/components/visualizations/ArchitectureDiagram";
import { architectureGuide, architectureIntro } from "@/config/architectureGuide";
import { ledgerline } from "@/config/projects";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { modeForNode } from "./layout";

const SystemScene = dynamic(() => import("./SystemScene"), { ssr: false });

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Guided architecture experience: the 3D model fills the whole area and a
 * translucent explanation panel floats above it. Steps, selection, camera
 * focus and flow emphasis are all driven by one piece of state (`step`).
 * Fills its positioned parent.
 */
export function SystemExperience() {
  const model = ledgerline.architecture;
  const modes = ledgerline.flowModes;
  const guide = architectureGuide;
  const total = guide.length + 1; // step 0 = whole-system overview

  const reduced = useReducedMotion();
  const coarse = useMediaQuery("(pointer: coarse)");
  const narrow = useMediaQuery("(max-width: 767px)");
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme !== "light";

  const [step, setStep] = useState(0);
  const [hovered, setHovered] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  // Rendered client-side only (the explorer is loaded with ssr: false).
  const [webgl] = useState<boolean | null>(() => (typeof document === "undefined" ? null : hasWebGL()));

  const labelRefs = useRef(new Map<string, HTMLElement>());
  const stepRef = useRef<HTMLSpanElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const entry = step > 0 ? guide[step - 1] : undefined;
  const selected = entry?.id ?? null;

  // The flow follows the explanation: the mode that best explains the component.
  const modeId = useMemo(() => modeForNode(modes, "transfer", selected), [modes, selected]);
  const mode = modes.find((m) => m.id === modeId) ?? modes[0];

  const connections = useMemo(() => {
    if (!selected) return [];
    return model.edges
      .filter((e) => e.from === selected || e.to === selected)
      .map((e) => {
        const outgoing = e.from === selected;
        const other = model.nodes.find((n) => n.id === (outgoing ? e.to : e.from));
        return other ? { node: other, outgoing, async: Boolean(e.async) } : null;
      })
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [selected, model]);

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(total - 1, next));
      setStep(clamped);
      if (clamped === 0) setResetToken((t) => t + 1);
      bodyRef.current?.scrollTo({ top: 0 });
    },
    [total],
  );
  const selectNode = useCallback(
    (id: string) => {
      const i = guide.findIndex((g) => g.id === id);
      if (i >= 0) goTo(i + 1);
    },
    [guide, goTo],
  );
  const hover = useCallback((id: string | null) => setHovered(id), []);

  // Seed the live "packet at" text whenever the flow changes; the scene updates it.
  useEffect(() => {
    const first = model.nodes.find((n) => n.id === mode?.path[0]);
    if (stepRef.current) stepRef.current.textContent = first?.label ?? "";
  }, [mode, model.nodes]);

  const onKey = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest("[role=tablist]")) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(step + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(step - 1);
    }
  };

  const show3D = webgl === true && !failed;
  const pathSet = new Set(mode?.path ?? []);
  const related = new Set(connections.map((c) => c.node.id));
  // Frame the model in the free space beside (desktop) or above (mobile) the panel.
  const viewShift: [number, number] = narrow ? [0, 0.22] : [0.16, 0.05];

  if (!mode) return null;

  return (
    <div className="absolute inset-0 overflow-hidden" onKeyDown={onKey}>
      {/* ------------------------------------------------ scene layer */}
      {show3D ? (
        <div className={cn("absolute inset-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}>
          <SceneBoundary onError={() => setFailed(true)}>
            <SystemScene
              model={model}
              dark={dark}
              path={mode.path}
              selectedId={selected}
              hoveredId={hovered}
              reduced={reduced}
              quality={coarse || narrow ? "low" : "high"}
              orbit={!coarse}
              viewShift={viewShift}
              resetToken={resetToken}
              active
              onSelect={selectNode}
              onHover={hover}
              labelRefs={labelRefs}
              stepRef={stepRef}
              onReady={() => setReady(true)}
            />
          </SceneBoundary>

          {/* Projected annotations; clicking one explains that component. */}
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            {!narrow &&
              model.layers.map((l) => (
                <span
                  key={l.id}
                  ref={(el) => {
                    if (el) labelRefs.current.set(`layer:${l.id}`, el);
                    else labelRefs.current.delete(`layer:${l.id}`);
                  }}
                  className="absolute left-0 top-0 opacity-0 will-change-transform"
                >
                  <span className="label-mono absolute -translate-y-1/2 whitespace-nowrap !text-[9px] text-muted/60">{l.label}</span>
                </span>
              ))}
            {model.nodes.map((n) => {
              const isSel = n.id === selected;
              const isHov = n.id === hovered;
              const isRel = related.has(n.id);
              const quiet = selected !== null && !isSel && !isRel && !isHov;
              const hideOnMobile = narrow && selected !== null && !isSel && !isRel;
              return (
                <button
                  key={n.id}
                  type="button"
                  tabIndex={-1}
                  ref={(el) => {
                    if (el) labelRefs.current.set(n.id, el);
                    else labelRefs.current.delete(n.id);
                  }}
                  onClick={() => selectNode(n.id)}
                  onPointerEnter={() => hover(n.id)}
                  onPointerLeave={() => hover(null)}
                  className="pointer-events-auto absolute left-0 top-0 opacity-0 outline-none will-change-transform"
                >
                  <span className="absolute bottom-0 left-0 flex -translate-x-1/2 flex-col items-center whitespace-nowrap">
                    <span
                      className={cn(
                        "rounded-[4px] border px-1.5 py-0.5 font-mono tracking-[0.08em] transition-[color,background-color,border-color,opacity] duration-300",
                        narrow ? "text-[8.5px]" : "text-[10px]",
                        isSel
                          ? "border-accent/60 bg-bg/85 text-fg"
                          : isHov
                            ? "border-line-strong bg-bg/80 text-fg"
                            : isRel
                              ? "border-line bg-bg/70 text-fg/85"
                              : "border-transparent bg-bg/50 text-muted",
                        quiet && "opacity-45",
                        hideOnMobile && "hidden",
                      )}
                    >
                      {n.label.toUpperCase()}
                    </span>
                    <span aria-hidden className={cn("h-2.5 w-px", isSel ? "bg-accent/70" : "bg-line-strong", hideOnMobile && "hidden")} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        webgl !== null && (
          <div className="absolute inset-0 flex items-start justify-center overflow-auto p-6 md:items-center md:justify-end md:pl-[440px]">
            <div className="w-full max-w-[600px]">
              <ArchitectureDiagram
                model={model}
                selectedId={selected}
                highlightIds={selected ? null : mode.path}
                onSelect={selectNode}
                label="Ledgerline simplified architecture (static view)"
              />
              <p className="label-mono mt-3 text-center !text-[10px] text-muted">Static view — 3D rendering is unavailable on this device</p>
            </div>
          </div>
        )
      )}

      {show3D && !ready && (
        <p className="label-mono absolute inset-0 flex items-center justify-center !text-[10px] text-muted" role="status">
          Assembling the 3D model…
        </p>
      )}

      {/* Soft scrim behind the panel for legibility; the model stays visible. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,color-mix(in_srgb,var(--bg)_50%,transparent),transparent_40%)] max-md:bg-[linear-gradient(0deg,color-mix(in_srgb,var(--bg)_55%,transparent),transparent_50%)]"
      />

      {/* ------------------------------------------------ explanation overlay */}
      <section
        aria-label="Architecture explanation"
        className={cn(
          "arch-glass absolute z-10 flex flex-col overflow-hidden rounded-2xl",
          narrow ? "inset-x-3 bottom-3 max-h-[50%]" : "bottom-5 left-5 top-5 w-[min(400px,42vw)]",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--glass-border)] px-5 py-2.5">
          <p className="label-mono !text-[10px] text-muted">
            <span className="text-accent">{String(step).padStart(2, "0")}</span> / {String(total - 1).padStart(2, "0")}
            <span className="ml-2">{step === 0 ? "System overview" : "Component"}</span>
          </p>
          {step > 0 && (
            <button
              type="button"
              onClick={() => goTo(0)}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-full px-2 text-[12px] text-muted transition-colors hover:text-fg"
            >
              <Maximize2 aria-hidden className="size-3.5" /> Whole system
            </button>
          )}
        </div>

        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: reduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              {entry ? (
                <article>
                  <h3 className="font-display text-[1.55rem] font-medium leading-tight tracking-tight">{entry.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-fg/85">{entry.summary}</p>

                  <dl className="mt-5 space-y-4 text-[13.5px] leading-relaxed">
                    <Field label="Role in the system">{entry.role}</Field>
                    <Field label="Receives">{entry.receives}</Field>
                    <Field label="Sends / changes">{entry.sends}</Field>
                    <div>
                      <dt className="label-mono !text-[9.5px] text-muted">Connected to</dt>
                      <dd className="mt-2 flex flex-wrap gap-1.5">
                        {connections.map((c) => (
                          <button
                            key={c.node.id}
                            type="button"
                            onClick={() => selectNode(c.node.id)}
                            className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-[var(--glass-border)] px-2 font-mono text-[11px] text-fg/85 transition-colors hover:border-accent/50 hover:text-fg"
                          >
                            <span aria-hidden className="text-muted">{c.outgoing ? "→" : "←"}</span>
                            {c.node.label}
                            {c.async && <span className="text-muted">(async)</span>}
                            <span className="sr-only">{c.outgoing ? "(outgoing)" : "(incoming)"}</span>
                          </button>
                        ))}
                      </dd>
                    </div>
                    <div>
                      <dt className="label-mono !text-[9.5px] text-muted">Engineering decisions</dt>
                      <dd>
                        <ul className="mt-2 space-y-1.5">
                          {entry.decisions.map((d) => (
                            <li key={d} className="flex gap-2.5">
                              <span aria-hidden className="mt-[0.6em] size-1 shrink-0 rounded-full bg-accent/80" />
                              <span className="font-mono text-[12px] leading-relaxed text-fg/90">{d}</span>
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                    <div className="border-l-2 border-accent/50 pl-3">
                      <dt className="label-mono !text-[9.5px] text-muted">Why it matters</dt>
                      <dd className="mt-1 text-fg/90">{entry.why}</dd>
                    </div>
                  </dl>
                </article>
              ) : (
                <article>
                  <h3 className="font-display text-[1.55rem] font-medium leading-tight tracking-tight">{architectureIntro.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-fg/85">{architectureIntro.summary}</p>
                  <ul className="mt-4 space-y-1.5 text-[13px] text-muted">
                    {architectureIntro.points.map((pt) => (
                      <li key={pt} className="flex gap-2.5">
                        <span aria-hidden className="mt-[0.6em] size-1 shrink-0 rounded-full bg-line-strong" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                  <p className="label-mono mt-6 !text-[9.5px] text-muted">Components</p>
                  <ol className="mt-2 grid grid-cols-2 gap-1">
                    {guide.map((g, i) => (
                      <li key={g.id}>
                        <button
                          type="button"
                          onClick={() => goTo(i + 1)}
                          className={cn(
                            "flex min-h-9 w-full items-center gap-2 rounded-md px-2 text-left text-[13px] transition-colors hover:bg-[var(--glass-hover)] hover:text-fg",
                            pathSet.has(g.id) ? "text-fg/90" : "text-muted",
                          )}
                        >
                          <span className="font-mono text-[10px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                          {g.title}
                        </button>
                      </li>
                    ))}
                  </ol>
                </article>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="border-t border-[var(--glass-border)] px-5 py-2.5">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => goTo(step - 1)} disabled={step === 0} aria-label="Previous step" className="glass-ctl">
              <ArrowLeft aria-hidden className="size-4" />
            </button>
            <div className="flex flex-1 items-center justify-center gap-1" aria-hidden>
              {Array.from({ length: total }, (_, i) => (
                <span key={i} className={cn("h-1 rounded-full transition-all duration-300", i === step ? "w-4 bg-accent" : "w-1 bg-line-strong")} />
              ))}
            </div>
            <button
              type="button"
              onClick={() => goTo(step + 1)}
              disabled={step === total - 1}
              aria-label={step === 0 ? "Start the walkthrough" : "Next step"}
              className="glass-ctl gap-1.5 !px-3"
            >
              <span className="text-[12.5px]">{step === 0 ? "Start" : "Next"}</span>
              <ArrowRight aria-hidden className="size-4" />
            </button>
          </div>
          <p className="mt-1.5 truncate font-mono text-[10.5px] text-muted">
            Flow · {mode.label}
            {reduced ? (
              " · path shown statically (reduced motion)"
            ) : (
              <>
                {" "}· at <span ref={stepRef} className="text-fg/80" />
              </>
            )}
          </p>
        </div>
      </section>

      {show3D && ready && !narrow && (
        <p className="label-mono pointer-events-none absolute bottom-5 right-5 !text-[9.5px] text-muted/80">
          {coarse ? "Tap a module" : "Drag to orbit · click a module · ← → to step"}
        </p>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="label-mono !text-[9.5px] text-muted">{label}</dt>
      <dd className="mt-1 text-fg/85">{children}</dd>
    </div>
  );
}
