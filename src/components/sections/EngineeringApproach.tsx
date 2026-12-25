import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { IntegrityVisual } from "@/components/visualizations/IntegrityVisual";
import { LayersVisual } from "@/components/visualizations/LayersVisual";
import { QueryAccessVisual } from "@/components/visualizations/QueryAccessVisual";
import { principles } from "@/config/principles";
import type { Principle } from "@/types";

const visuals: Record<Principle["id"], ReactNode> = {
  integrity: <IntegrityVisual />,
  performance: <QueryAccessVisual />,
  scalability: <LayersVisual />,
};

export function EngineeringApproach() {
  return (
    <section id="engineering" aria-labelledby="engineering-title" className="border-t border-line py-24 sm:py-32">
      <div className="container-page">
        <SectionHeader
          id="engineering-title"
          index="02"
          label="Engineering approach"
          title="Good systems are designed beneath the surface."
          intro="The quality of a backend is not defined only by what it can do, but by how reliably it behaves when things get complicated."
        />

        <div className="mt-16 divide-y divide-line border-y border-line sm:mt-20">
          {principles.map((p, i) => (
            <Reveal key={p.id} delay={i * 60} className="grid gap-10 py-12 lg:grid-cols-12 lg:gap-12 lg:py-16">
              <div className="lg:col-span-5">
                <p className="label-mono flex items-center gap-3 text-muted">
                  <span className="inline-flex size-6 items-center justify-center rounded-full border border-line-strong font-mono text-[10px] text-accent">
                    {p.index}
                  </span>
                  {p.name}
                </p>
                <h3 className="mt-5 font-display text-[clamp(1.6rem,3vw,2.25rem)] font-medium leading-tight tracking-[-0.02em]">
                  {p.title}
                </h3>
                <p className="mt-4 max-w-[48ch] leading-relaxed text-muted text-pretty">{p.description}</p>

                <details className="group mt-6 max-w-[48ch] border-t border-line pt-4">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm text-fg [&::-webkit-details-marker]:hidden">
                    In practice
                    <Plus aria-hidden className="size-4 text-muted transition-transform duration-200 group-open:rotate-45" />
                  </summary>
                  <ul className="mt-2 space-y-2.5 pb-1">
                    {p.inPractice.map((item) => (
                      <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-muted">
                        <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-accent" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-5 sm:p-7 lg:col-span-7">{visuals[p.id]}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
