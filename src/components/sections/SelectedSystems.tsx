import { BankingSystemCard, LedgerlineCard } from "@/components/projects/ProjectCard";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function SelectedSystems() {
  return (
    <section id="work" aria-labelledby="work-title" className="border-t border-line py-24 sm:py-32">
      <div className="container-page">
        <SectionHeader
          id="work-title"
          index="01"
          label="Selected systems"
          title="Built with intention."
          intro="Projects are more than features. They are collections of decisions about data, reliability, architecture, and trade-offs."
        />
        <div className="mt-16 space-y-6 sm:mt-20">
          <Reveal>
            <LedgerlineCard />
          </Reveal>
          <Reveal delay={80}>
            <BankingSystemCard />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
