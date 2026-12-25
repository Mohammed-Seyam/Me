import { ArrowUp } from "lucide-react";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { siteConfig } from "@/config/site";
import { external } from "@/lib/utils";
import { CurrentYear } from "./CurrentYear";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="container-page flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <span className="inline-flex size-8 items-center justify-center rounded-md border border-line-strong font-mono text-[12px] font-medium tracking-[0.08em]">
            {siteConfig.monogram}
          </span>
          <div className="text-sm">
            <p className="text-fg">{siteConfig.role}.</p>
            <p className="text-muted">Designed with intention. Built with care.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <a
            href={siteConfig.links.github}
            {...external}
            className="inline-flex min-h-11 items-center gap-2 transition-colors hover:text-fg"
          >
            <GithubIcon className="size-4" /> GitHub
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <span className="font-mono text-xs">
            © <CurrentYear /> {siteConfig.name}
          </span>
          <a
            href="#top"
            className="group inline-flex min-h-11 items-center gap-2 transition-colors hover:text-fg"
          >
            Back to top
            <ArrowUp aria-hidden className="size-4 stroke-[1.6] transition-transform duration-200 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
