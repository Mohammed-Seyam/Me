# Mohammed Seyam — Backend Engineer Portfolio

A single-page portfolio built around one idea: **Systems, under the hood**.
Instead of project cards, visitors explore how a system is designed, how data
moves through it, and why each engineering decision was made.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Quality checks:

```bash
npm run typecheck
npm run lint
```

## Configuration

Copy `.env.example` to `.env.local` and fill in what you have:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL used for metadata, Open Graph and the sitemap |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Shows the email channel and points "Get in touch" at it. Hidden when empty |
| `NEXT_PUBLIC_LINKEDIN_URL` | Shows the LinkedIn channel. Hidden when empty |

These are read at build time, so rebuild after changing them.

## Where the content lives

All content is data, separate from presentation:

- `src/config/site.ts`: name, role, links, navigation
- `src/config/projects.ts`: Ledgerline (overview, architecture model, transfer flow, decisions, testing) and the Banking System
- `src/config/experiments.ts`: Engineering Lab. Add **real** measurements to an experiment's `results` and the UI renders them in place of the empty state
- `src/config/principles.ts`: Engineering Approach copy

## Architecture

- **Next.js App Router, Server Components by default.** Client components are limited to interactive islands (nav, theme toggle, diagrams, lab filter, explorer).
- **Project explorer** is a native `<dialog>` (browser-managed focus trap, Escape, inert background) and is code-split, fetched only on hover, focus or click of "Explore the system".
- **3D depth view** (Three.js / React Three Fiber) loads only when selected inside the explorer, with a WebGL check and an error boundary that falls back to the SVG diagram. Labels are canvas-texture sprites (no DOM overlays, no font downloads).
- **One architecture model** (`ArchitectureModel`) drives the SVG diagram, the mobile list view and the 3D scene.
- **Scroll reveals** use one IntersectionObserver plus CSS. Content is hidden only once JS has run, so it stays visible without JavaScript and under `prefers-reduced-motion`.
- **Theme switching** uses `next-themes` and a single View Transition crossfade, with an instant switch when the API is missing or motion is reduced.

## Honesty rules baked into the content

No benchmarks, coverage percentages, employment history or production claims.
Conceptual diagrams and illustrative snippets are labelled as such; planned work
(for example a double-entry ledger) is marked **PLANNED**.
