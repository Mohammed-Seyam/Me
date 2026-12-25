/** Honest, explicit status labels used across projects and experiments. */
export type Status = "BUILT" | "IN PROGRESS" | "PLANNED" | "EXPERIMENTAL";

export interface NavItem {
  id: string;
  label: string;
  href: `#${string}`;
}

export interface SiteLinks {
  github: string;
  /** null = not provided; the UI hides the channel. */
  linkedin: string | null;
  /** null = not configured; the UI hides the channel. */
  email: string | null;
}

export interface SiteConfig {
  name: string;
  monogram: string;
  role: string;
  location: string;
  title: string;
  description: string;
  url: string;
  links: SiteLinks;
  nav: NavItem[];
  /** Maps a page section id to the nav item it activates (null = none). */
  sectionToNav: Record<string, string | null>;
}

/* ------------------------------------------------------------------ */
/* Architecture model — shared by the SVG diagram, list view and 3D.  */
/* ------------------------------------------------------------------ */

export type NodeKind = "client" | "service" | "guard" | "data" | "async";

export interface ArchLayer {
  id: string;
  label: string;
  /** Row position in diagram units. */
  y: number;
}

export interface ArchNode {
  id: string;
  label: string;
  sublabel: string;
  kind: NodeKind;
  layer: string;
  /** Centre position in diagram units. */
  x: number;
  y: number;
  description: string;
  details: string[];
}

export interface ArchEdge {
  from: string;
  to: string;
  /** Asynchronous / deferred relationship (drawn dashed). */
  async?: boolean;
}

export interface ArchitectureModel {
  width: number;
  height: number;
  nodeWidth: number;
  nodeHeight: number;
  layers: ArchLayer[];
  nodes: ArchNode[];
  edges: ArchEdge[];
}

export interface FlowStep {
  id: string;
  title: string;
  summary: string;
  detail: string;
  /** Architecture nodes involved in this step. */
  nodes: string[];
  /** Illustrative snippet — not copied from the repository. */
  snippet?: string;
}

export interface FlowMode {
  id: string;
  label: string;
  description: string;
  /** Ordered node ids; every consecutive pair must be an edge. */
  path: string[];
  /** Shown as a selectable mode; others are used when a component needs them. */
  primary: boolean;
}

export interface EngineeringDecision {
  id: string;
  problem: string;
  risk: string;
  decision: string;
  why: string;
}

export interface Project {
  slug: string;
  name: string;
  category: string;
  status: Status;
  summary: string;
  stack: string[];
  repoUrl: string | null;
  /** Optional project URL — only set once one genuinely exists. */
  projectUrl: string | null;
  collaborative: boolean;
  note?: string;
}

export interface LedgerlineData extends Project {
  overview: {
    intro: string;
    challenges: { title: string; body: string }[];
    facts: { label: string; value: string }[];
    disclaimer: string;
  };
  architecture: ArchitectureModel;
  flow: FlowStep[];
  flowModes: FlowMode[];
  decisions: EngineeringDecision[];
  planned: { title: string; body: string }[];
  testing: {
    headline: { value: string; label: string };
    areas: { title: string; body: string }[];
    environment: string[];
    note: string;
  };
}

/* ------------------------------------------------------------------ */
/* Engineering lab                                                    */
/* ------------------------------------------------------------------ */

export interface ExperimentResult {
  label: string;
  value: string;
  unit?: string;
  context?: string;
}

export interface Experiment {
  id: string;
  index: string;
  title: string;
  category: string;
  status: Extract<Status, "PLANNED" | "EXPERIMENTAL" | "IN PROGRESS">;
  question: string;
  approach: string[];
  tools: string[];
  metrics: string[];
  /** Only real, collected measurements belong here. */
  results?: ExperimentResult[];
}

export interface Principle {
  id: "integrity" | "performance" | "scalability";
  index: string;
  name: string;
  title: string;
  description: string;
  inPractice: string[];
}
