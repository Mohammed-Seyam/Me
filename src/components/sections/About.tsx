import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { siteConfig } from "@/config/site";

const profile = [
  { k: "Location", v: siteConfig.location },
  { k: "Focus", v: "Backend Engineering" },
  { k: "Current interests", v: "System Design / Database Engineering / Performance" },
  { k: "Primary stack", v: "PHP / Laravel / MySQL" },
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-line py-24 sm:py-32">
      <div className="container-page">
        <SectionHeader id="about-title" index="04" label="About" title="Still learning. Always building." />
        <div className="mt-14 grid gap-12 md:grid-cols-12 md:gap-8">
          <Reveal className="space-y-5 text-[1.0625rem] leading-relaxed text-muted md:col-span-6 md:col-start-4">
            <p className="text-fg">
              I&apos;m a backend developer interested in the engineering decisions that make software reliable,
              maintainable, and efficient.
            </p>
            <p>My work revolves around backend architecture, relational databases, transaction handling, and performance.</p>
            <p>
              I enjoy understanding how systems behave beneath the surface — from how data is structured to how
              concurrent operations interact.
            </p>
            <p>
              I&apos;m continuously building, testing, and improving projects to turn theoretical knowledge into
              practical engineering experience.
            </p>
          </Reveal>
          <Reveal delay={100} className="md:col-span-3">
            <dl className="rounded-xl border border-line bg-surface font-mono text-[13px]">
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <span className="label-mono !text-[10px] text-muted">profile.yml</span>
                <span aria-hidden className="size-1.5 rounded-full bg-accent" />
              </div>
              {profile.map((row) => (
                <div key={row.k} className="border-b border-line px-5 py-4 last:border-0">
                  <dt className="label-mono !text-[10px] text-muted">{row.k}</dt>
                  <dd className="mt-1.5 leading-relaxed text-fg">{row.v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
