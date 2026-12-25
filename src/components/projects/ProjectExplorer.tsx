"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ledgerline } from "@/config/projects";
import { cn, external } from "@/lib/utils";
import { EngineeringDecision } from "./EngineeringDecision";
import { LedgerlineArchitecture } from "./LedgerlineArchitecture";
import { TransactionFlow } from "./TransactionFlow";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture" },
  { id: "flow", label: "Transaction flow" },
  { id: "decisions", label: "Decisions" },
  { id: "testing", label: "Testing" },
  { id: "repository", label: "Repository" },
] as const;
type TabId = (typeof tabs)[number]["id"];

/**
 * Full-screen, accessible project explorer built on the native <dialog>:
 * focus is trapped by the browser, Escape closes it and the page behind is
 * inert. Content is split into keyboard-navigable tabs.
 */
export default function ProjectExplorer({ onClose }: { onClose: () => void }) {
  const p = ledgerline;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [tab, setTab] = useState<TabId>("overview");

  useEffect(() => {
    const dialog = dialogRef.current;
    // No cleanup close(): removing the element ends the modal state, and a
    // close() here would fire a late `close` event under Strict Mode.
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const select = (id: TabId, focus = false) => {
    setTab(id);
    scrollRef.current?.scrollTo({ top: 0 });
    if (focus) tabRefs.current[tabs.findIndex((t) => t.id === id)]?.focus();
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = tabs.length;
    const next =
      e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    const target = tabs[next];
    if (next >= 0 && target) {
      e.preventDefault();
      select(target.id, true);
    }
  };

  return (
    <dialog ref={dialogRef} className="explorer" aria-labelledby="explorer-title" onClose={onClose}>
      <MotionConfig reducedMotion="user">
        <div className="flex h-full flex-col">
          <header className="relative z-20 shrink-0 border-b border-line bg-bg/90 backdrop-blur-md">
            <div className="container-page flex items-center justify-between gap-4 pt-4">
              <div className="min-w-0">
                <p className="label-mono !text-[10.5px] text-muted">
                  <span className="text-accent">System explorer</span> · {p.category}
                </p>
                <h2 id="explorer-title" className="mt-1 flex items-center gap-3 font-display text-2xl font-medium tracking-tight">
                  {p.name}
                  <StatusBadge status={p.status} className="hidden sm:inline-flex" />
                </h2>
              </div>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close system explorer"
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-fg transition-colors hover:border-line-strong hover:bg-surface"
              >
                <X aria-hidden className="size-[18px]" />
              </button>
            </div>
            <div className="container-page">
              <div role="tablist" aria-label="Ledgerline sections" className="no-scrollbar -mb-px mt-3 flex gap-1 overflow-x-auto">
                {tabs.map((t, i) => (
                  <button
                    key={t.id}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    role="tab"
                    type="button"
                    id={`tab-${t.id}`}
                    aria-selected={tab === t.id}
                    aria-controls={`panel-${t.id}`}
                    tabIndex={tab === t.id ? 0 : -1}
                    onClick={() => select(t.id)}
                    onKeyDown={(e) => onTabKey(e, i)}
                    className={cn(
                      "relative min-h-11 shrink-0 whitespace-nowrap border-b px-3 text-[13.5px] transition-colors duration-200",
                      tab === t.id ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg",
                    )}
                  >
                    <span className="mr-1.5 font-mono text-[10.5px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </header>

          <div
            ref={scrollRef}
            className={cn(
              "relative min-h-0 flex-1",
              tab === "architecture" ? "overflow-hidden" : "overflow-y-auto overscroll-contain",
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                role="tabpanel"
                id={`panel-${tab}`}
                aria-labelledby={`tab-${tab}`}
                tabIndex={0}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "focus-visible:outline-offset-[-4px]",
                  tab === "architecture" ? "absolute inset-0" : "container-page py-10 sm:py-14",
                )}
              >
                {tab === "overview" && <Overview onNavigate={select} />}
                {tab === "architecture" && <LedgerlineArchitecture model={p.architecture} />}
                {tab === "flow" && <TransactionFlow steps={p.flow} model={p.architecture} />}
                {tab === "decisions" && <Decisions />}
                {tab === "testing" && <Testing />}
                {tab === "repository" && <Repository />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </MotionConfig>
    </dialog>
  );
}

function PanelTitle({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="max-w-3xl">
      <p className="label-mono text-muted">{label}</p>
      <h3 className="mt-3 font-display text-[clamp(1.75rem,3.6vw,2.5rem)] font-medium leading-[1.08] tracking-[-0.025em]">{title}</h3>
      {children && <div className="mt-4 text-[1.0625rem] leading-relaxed text-muted">{children}</div>}
    </div>
  );
}

function Overview({ onNavigate }: { onNavigate: (id: TabId) => void }) {
  const o = ledgerline.overview;
  return (
    <div>
      <PanelTitle label="A · Overview" title="Moving money is easy. Moving it correctly is the work.">
        <p className="max-w-[66ch]">{o.intro}</p>
      </PanelTitle>

      <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-4">
        {o.facts.map((f) => (
          <div key={f.label} className="bg-surface p-5">
            <dt className="label-mono !text-[10.5px] text-muted">{f.label}</dt>
            <dd className="mt-2 font-mono text-2xl text-fg">{f.value}</dd>
          </div>
        ))}
      </dl>

      <h4 className="label-mono mt-12 text-muted">Engineering challenges explored</h4>
      <ul className="mt-4 grid gap-4 md:grid-cols-2">
        {o.challenges.map((c, i) => (
          <li key={c.title} className="rounded-xl border border-line p-6">
            <p className="font-mono text-[11px] text-accent">0{i + 1}</p>
            <p className="mt-2 font-display text-lg font-medium">{c.title}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{c.body}</p>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-col gap-6 rounded-xl border border-dashed border-line-strong p-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-[60ch] text-[14px] leading-relaxed text-muted">{o.disclaimer}</p>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button type="button" onClick={() => onNavigate("architecture")} className="ctl px-4 text-[13px]">
            See the architecture
          </button>
          <button type="button" onClick={() => onNavigate("flow")} className="ctl px-4 text-[13px]">
            Walk through a transfer
          </button>
        </div>
      </div>
    </div>
  );
}

function Decisions() {
  return (
    <div>
      <PanelTitle label="D · Engineering decisions" title="Every safeguard answers a specific failure.">
        <p className="max-w-[62ch]">Each decision below starts from a concrete risk, not from a technology.</p>
      </PanelTitle>
      <div className="mt-10 border-b border-line">
        {ledgerline.decisions.map((d, i) => (
          <EngineeringDecision key={d.id} decision={d} index={i} />
        ))}
      </div>
      <div className="mt-10">
        <p className="label-mono text-muted">Next engineering improvement</p>
        {ledgerline.planned.map((p) => (
          <div key={p.title} className="mt-4 flex flex-col gap-3 rounded-xl border border-dashed border-line-strong p-6 sm:flex-row sm:items-start sm:gap-6">
            <StatusBadge status="PLANNED" className="w-fit shrink-0" />
            <div>
              <p className="font-display text-lg font-medium">{p.title}</p>
              <p className="mt-1 max-w-[62ch] text-[15px] leading-relaxed text-muted">
                {p.body} Not implemented yet.
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Testing() {
  const t = ledgerline.testing;
  return (
    <div>
      <PanelTitle label="E · Testing" title="Behavior you can re-verify on every change.">
        <p className="max-w-[62ch]">
          Transfer logic is the part of the system where a regression costs the most, so it is covered by feature
          tests that exercise the application end to end through PHPUnit.
        </p>
      </PanelTitle>

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-line bg-surface p-7 lg:col-span-4">
          <p className="font-mono text-5xl tracking-tight text-fg">{t.headline.value}</p>
          <p className="mt-2 text-[15px] text-muted">{t.headline.label}</p>
          <p className="mt-6 border-t border-line pt-5 text-[13px] leading-relaxed text-muted">{t.note}</p>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:col-span-8">
          {t.areas.map((a) => (
            <li key={a.title} className="bg-surface p-6">
              <p className="flex items-center gap-2 font-display text-[17px] font-medium">
                <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                {a.title}
              </p>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{a.body}</p>
            </li>
          ))}
          <li className="bg-surface p-6">
            <p className="label-mono !text-[10.5px] text-muted">Framework</p>
            <p className="mt-2 font-mono text-[14px]">PHPUnit · feature tests</p>
          </li>
        </ul>
      </div>

      <h4 className="label-mono mt-12 text-muted">Reproducible environment</h4>
      <ul className="mt-4 flex flex-wrap gap-2">
        {t.environment.map((e) => (
          <li key={e} className="rounded-md border border-line px-3 py-2 font-mono text-[12.5px] text-fg/90">
            {e}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Repository() {
  const p = ledgerline;
  return (
    <div>
      <PanelTitle label="F · Repository" title="Read the code behind the decisions.">
        <p className="max-w-[60ch]">
          The source, Docker environment and test suite are on GitHub. Clone it, run the setup, and the tests tell
          you whether every claim on this page holds.
        </p>
      </PanelTitle>
      {p.repoUrl && (
        <a
          href={p.repoUrl}
          {...external}
          className="group mt-10 flex flex-col gap-6 rounded-2xl border border-line bg-surface p-7 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-accent/50 sm:flex-row sm:items-center sm:justify-between sm:p-9"
        >
          <span className="flex items-center gap-5">
            <span className="inline-flex size-12 items-center justify-center rounded-xl border border-line-strong">
              <GithubIcon className="size-6" />
            </span>
            <span>
              <span className="block font-mono text-[13px] text-muted">github.com/Mohammed-Seyam</span>
              <span className="block font-display text-2xl font-medium tracking-tight">-Ledgerline</span>
            </span>
          </span>
          <span className="inline-flex items-center gap-2 text-sm font-medium">
            Open repository
            <span className="sr-only">(opens in a new tab)</span>
            <ArrowUpRight aria-hidden className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </a>
      )}
      <ul aria-label="Technology" className="mt-6 flex flex-wrap gap-2">
        {p.stack.map((s) => (
          <li key={s} className="rounded-md border border-line px-2.5 py-1 font-mono text-[11.5px] text-muted">
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
