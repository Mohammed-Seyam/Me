import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { experiments } from "@/config/experiments";
import { LabNotebook } from "./LabNotebook";

export function EngineeringLab() {
  const measured = experiments.filter((e) => e.results?.length).length;
  return (
    <section id="lab" aria-labelledby="lab-title" className="border-t border-line bg-surface-2/40 py-24 sm:py-32">
      <div className="container-page">
        <SectionHeader
          id="lab-title"
          index="03"
          label="Engineering lab"
          title="Curiosity, tested."
          intro="An evolving collection of technical experiments, database investigations, and performance measurements."
        />
        <Reveal className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-2 font-mono text-[12px] text-muted md:ml-[25%] md:pl-8">
          <span>
            {experiments.length} experiments logged
          </span>
          <span>{measured} with recorded results</span>
          <span>Tools: MySQL EXPLAIN ANALYZE · k6</span>
        </Reveal>
        <Reveal delay={80} className="mt-12">
          <LabNotebook experiments={experiments} />
        </Reveal>
      </div>
    </section>
  );
}
