"use client";

import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import { useCallback, useRef, useState } from "react";

const loadExplorer = () => import("./ProjectExplorer");
const ProjectExplorer = dynamic(loadExplorer, { ssr: false });

/**
 * Opens the Ledgerline explorer. The explorer (and the 3D scene inside it)
 * is code-split and only fetched on intent — hover, focus or click.
 */
export function ExploreSystemButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const prefetch = useCallback(() => {
    void loadExplorer();
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        onPointerEnter={prefetch}
        onFocus={prefetch}
        aria-haspopup="dialog"
        className={
          "group/btn inline-flex min-h-11 items-center gap-2 rounded-full bg-fg px-5 text-sm font-medium text-bg " +
          "transition-[background-color,transform] duration-200 hover:bg-fg/88 active:translate-y-px " +
          (className ?? "")
        }
      >
        Explore the system
        <ArrowRight aria-hidden className="size-4 stroke-[1.75] transition-transform duration-200 group-hover/btn:translate-x-1 group-hover:translate-x-1" />
      </button>
      {open && <ProjectExplorer onClose={close} />}
    </>
  );
}
