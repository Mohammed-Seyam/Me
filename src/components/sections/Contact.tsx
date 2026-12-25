import { Mail } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/config/site";
import { external } from "@/lib/utils";

export function Contact() {
  const { github, linkedin, email } = siteConfig.links;
  type Channel = { label: string; href: string; icon: React.ReactNode; newTab: boolean };
  const candidates: Array<Channel | null> = [
    email
      ? { label: "Email", href: `mailto:${email}`, icon: <Mail aria-hidden className="size-5 stroke-[1.6]" />, newTab: false }
      : null,
    { label: "GitHub", href: github, icon: <GithubIcon className="size-5" />, newTab: true },
    linkedin
      ? { label: "LinkedIn", href: linkedin, icon: <LinkedinIcon className="size-5" />, newTab: true }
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

            <ul className="mt-14 flex flex-wrap gap-3">
              {channels.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    {...(c.newTab ? external : {})}
                    aria-label={c.newTab ? `${c.label} (opens in a new tab)` : c.label}
                    title={c.label}
                    className="flex size-12 items-center justify-center rounded-full border border-line-strong text-muted transition-colors hover:border-accent hover:text-accent"
                  >
                    {c.icon}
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
