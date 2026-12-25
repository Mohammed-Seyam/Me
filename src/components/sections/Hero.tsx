import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { HeroDiagram, HeroDiagramCompact } from "@/components/visualizations/HeroDiagram";
import { siteConfig } from "@/config/site";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div
        aria-hidden
        className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_70%_40%,black,transparent)]"
      />
      <div className="container-page relative grid min-h-[min(100dvh,980px)] items-center gap-14 pb-20 pt-[calc(var(--nav-h)+3.5rem)] lg:grid-cols-12 lg:gap-10 lg:pb-24">
        <div className="lg:col-span-7">
          <p className="label-mono enter-fade flex items-center gap-3 text-muted" style={d(0)}>
            <span className="size-1.5 rounded-full bg-accent" aria-hidden />
            {siteConfig.role} · {siteConfig.location}
          </p>
          <h1
            id="hero-title"
            className="enter-rise mt-6 font-display text-[clamp(2.5rem,6vw,4.75rem)] font-medium leading-[1.03] tracking-[-0.035em]"
            style={d(150)}
          >
            <span className="block text-balance">Building systems.</span>
            <span className="block text-balance text-muted">Thinking beyond code.</span>
          </h1>
          <p
            className="enter-rise mt-7 max-w-[54ch] text-[1.0625rem] leading-relaxed text-muted text-pretty sm:text-lg"
            style={d(350)}
          >
            I design and build backend systems with a focus on data integrity, performance, and scalability. I
            care about what happens beneath the interface — where architecture, databases, and engineering
            decisions shape the reliability of software.
          </p>
          <div className="enter-rise mt-10 flex flex-wrap items-center gap-3" style={d(500)}>
            <ButtonLink href="#work">Explore my work</ButtonLink>
            <ButtonLink
              href={siteConfig.links.github}
              newTab
              variant="secondary"
              icon="external"
              leading={<GithubIcon className="size-4" />}
            >
              View GitHub
            </ButtonLink>
          </div>
          <dl className="enter-fade mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-line pt-6" style={d(700)}>
            {[
              ["Focus", "System design"],
              ["Depth", "Databases"],
              ["Bias", "Measure first"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="label-mono !text-[10.5px] text-muted">{k}</dt>
                <dd className="mt-1.5 text-sm text-fg">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-5">
          <div className="hidden lg:block">
            <HeroDiagram />
          </div>
          <div className="lg:hidden">
            <HeroDiagramCompact />
          </div>
        </div>
      </div>
    </section>
  );
}
