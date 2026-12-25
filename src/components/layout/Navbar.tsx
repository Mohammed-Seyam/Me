"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { useActiveSection } from "@/hooks/useActiveSection";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

const sectionIds = Object.keys(siteConfig.sectionToNav);

export function Navbar() {
  const activeSection = useActiveSection(sectionIds);
  const activeNav = activeSection ? siteConfig.sectionToNav[activeSection] : null;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  const solid = scrolled || menuOpen;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300",
        solid
          ? "border-line bg-bg/85 backdrop-blur-md supports-[backdrop-filter]:bg-bg/70"
          : "border-transparent bg-transparent",
      )}
    >
      <nav aria-label="Primary" className="container-page flex h-[var(--nav-h)] items-center justify-between gap-6">
        <a
          href="#top"
          onClick={() => setMenuOpen(false)}
          aria-label={`${siteConfig.name} — back to top`}
          className="group flex items-center gap-2.5 font-mono text-sm font-medium tracking-[0.08em] text-fg transition-opacity duration-200 hover:opacity-75"
        >
          <span className="inline-flex size-8 items-center justify-center rounded-md border border-line-strong text-[12px]">
            {siteConfig.monogram}
          </span>
          <span className="hidden size-1.5 rounded-full bg-accent sm:block" aria-hidden />
        </a>

        <div className="flex items-center gap-2 md:gap-8">
          <ul className="hidden items-center gap-8 md:flex">
            {siteConfig.nav.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "nav-link text-sm transition-colors duration-200",
                      isActive ? "text-fg" : "text-muted hover:text-fg",
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border border-line text-fg md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X aria-hidden className="size-[18px]" /> : <Menu aria-hidden className="size-[18px]" />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        hidden={!menuOpen}
        className="border-t border-line bg-bg md:hidden"
      >
        <ul className="container-page flex flex-col py-3">
          {siteConfig.nav.map((item, i) => {
            const isActive = activeNav === item.id;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive ? "true" : undefined}
                  className="flex min-h-12 items-center justify-between border-b border-line py-3 font-display text-xl last:border-0"
                >
                  <span className={isActive ? "text-fg" : "text-muted"}>{item.label}</span>
                  <span className="label-mono text-muted">
                    0{i + 1}
                    {isActive && <span className="ml-2 inline-block size-1.5 rounded-full bg-accent align-middle" />}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </header>
  );
}
