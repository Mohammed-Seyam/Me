import type { SiteConfig } from "@/types";

/**
 * Central site configuration.
 *
 * Optional contact channels are read from environment variables so no
 * placeholder address is ever rendered as a real one. Leave them unset and
 * the UI hides those channels. See `.env.example`.
 */
function optional(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export const siteConfig: SiteConfig = {
  name: "Mohammed Seyam",
  monogram: "MS",
  role: "Backend Engineer",
  location: "Egypt",
  title: "Mohammed Seyam — Backend Engineer | System Design & Database Engineering",
  description:
    "Explore the engineering work, backend systems, database experiments, and technical thinking of Mohammed Seyam.",
  url: optional(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000",
  links: {
    github: "https://github.com/Mohammed-Seyam",
    linkedin: optional(process.env.NEXT_PUBLIC_LINKEDIN_URL),
    email: optional(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
  },
  nav: [
    { id: "work", label: "Work", href: "#work" },
    { id: "engineering", label: "Engineering", href: "#engineering" },
    { id: "about", label: "About", href: "#about" },
    { id: "contact", label: "Contact", href: "#contact" },
  ],
  sectionToNav: {
    top: null,
    work: "work",
    engineering: "engineering",
    lab: "engineering",
    about: "about",
    contact: "contact",
  },
};
