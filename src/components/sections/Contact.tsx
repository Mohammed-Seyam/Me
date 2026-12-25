import { ArrowUpRight, Mail } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/config/site";
import { external } from "@/lib/utils";

export function Contact() {
  const { github, linkedin, email } = siteConfig.links;
  type Channel = { label: string; value: string; href: string; icon: React.ReactNode; newTab: boolean };
  const candidates: Array<Channel | null> = [
    email
      ? { label: "Email", value: email, href: `mailto:${email}`, icon: <Mail aria-hidden className="size-4 stroke-[1.6]" />, newTab: false }
      : null,
    { label: "GitHub", value: github.replace("https://", ""), href: github, icon: <GithubIcon className="size-4" />, newTab: true },
    linkedin
      ? { label: "LinkedIn", value: linkedin.replace(/^https?:\/\/(www\.)?/, ""), href: linkedin, icon: <LinkedinIcon className="size-4" />, newTab: true }
      : null,
  ];
  const channels = candidates.filter((c): c is Channel => c !== null);

  // Prefer email; without one configured, the primary action goes to GitHub.
  const primary = email ? { href: `mailto:${email}`, newTab: false } : { href: github, newTab: true };

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-line py-24 sm:py-36">
      <div className="container-page">
        <Reveal className="grid gap-12 md:grid-cols-12 md:gap-8">
          <p className="label-mono flex items-center gap-3 text-muted md:col-span-3 md:pt-4">
            <span className="text-accent">05</span>
            <span aria-hidden className="h-px w-6 bg-line-strong" />
            Contact
          </p>
          <div className="md:col-span-9">
            <h2
              id="contact-title"
              className="max-w-[14ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.035em]"
            >
              Have a system worth building?
            </h2>
            <p className="mt-6 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted">
              I&apos;m open to opportunities where thoughtful backend engineering, database design, and problem-solving matter.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <ButtonLink href={primary.href} newTab={primary.newTab} icon={primary.newTab ? "external" : "arrow"}>
                Get in touch
              </ButtonLink>
              {!email && <span className="text-[13px] text-muted">via GitHub</span>}
            </div>

            <ul className="mt-14 max-w-2xl divide-y divide-line border-y border-line">
              {channels.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    {...(c.newTab ? external : {})}
                    className="group flex min-h-14 items-center justify-between gap-4 py-4 transition-colors"
                  >
                    <span className="flex items-center gap-4">
                      <span className="text-muted transition-colors group-hover:text-accent">{c.icon}</span>
                      <span className="label-mono w-20 !text-[10.5px] text-muted">{c.label}</span>
                      <span className="truncate font-mono text-[13.5px] text-fg">{c.value}</span>
                    </span>
                    {c.newTab && <span className="sr-only">(opens in a new tab)</span>}
                    <ArrowUpRight aria-hidden className="size-4 shrink-0 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
