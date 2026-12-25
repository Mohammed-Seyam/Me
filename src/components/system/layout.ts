import * as THREE from "three";
import type { ArchNode, ArchitectureModel, FlowMode, NodeKind } from "@/types";

/**
 * Turns the shared ArchitectureModel (diagram units) into a 3D layout:
 * rising terraces, one per layer — client at the front and lowest, data at
 * the back and highest — with curved connectors between module surfaces.
 */

export const STEP_Y = 0.5;
export const STEP_Z = 2.05;
export const SLAB = { width: 8.6, depth: 1.7, thickness: 0.32 };
const X_SCALE = 1 / 60;
const CENTER_X = 380;

/** Module footprint per kind: half width, height, half depth. */
export const KIND_SIZE: Record<NodeKind, { hw: number; h: number; hd: number }> = {
  client: { hw: 0.78, h: 0.95, hd: 0.46 },
  service: { hw: 0.88, h: 0.52, hd: 0.5 },
  guard: { hw: 0.55, h: 0.6, hd: 0.5 },
  async: { hw: 0.7, h: 0.5, hd: 0.44 },
  data: { hw: 0.55, h: 0.66, hd: 0.55 },
};
// dbtx is a "service" by kind but drawn as a chamber; same footprint works.

export interface LayoutNode {
  node: ArchNode;
  /** Point on the slab surface under the module's centre. */
  base: THREE.Vector3;
  /** Where packets enter and connectors attach (module mid-height). */
  anchor: THREE.Vector3;
  /** Where the floating label sits. */
  labelAnchor: THREE.Vector3;
}

export interface LayoutEdge {
  key: string;
  from: string;
  to: string;
  async: boolean;
  curve: THREE.CubicBezierCurve3;
}

export interface LayoutLayer {
  id: string;
  label: string;
  index: number;
  /** Centre of the slab's top surface. */
  top: THREE.Vector3;
  labelAnchor: THREE.Vector3;
}

export interface SystemLayout {
  nodes: Map<string, LayoutNode>;
  edges: LayoutEdge[];
  edgeByPair: Map<string, LayoutEdge>;
  layers: LayoutLayer[];
  /** Orbit target for the default view. */
  center: THREE.Vector3;
  baseY: number;
}

export const pairKey = (a: string, b: string) => `${a}>${b}`;

export function buildLayout(model: ArchitectureModel): SystemLayout {
  const layerIndex = new Map(model.layers.map((l, i) => [l.id, i]));
  const layers: LayoutLayer[] = model.layers.map((l, i) => {
    const top = new THREE.Vector3(0, i * STEP_Y, -i * STEP_Z);
    return {
      id: l.id,
      label: l.label,
      index: i,
      top,
      labelAnchor: new THREE.Vector3(SLAB.width / 2 + 0.2, top.y - 0.2, top.z + SLAB.depth / 2),
    };
  });

  const nodes = new Map<string, LayoutNode>();
  for (const n of model.nodes) {
    const i = layerIndex.get(n.layer) ?? 0;
    const base = new THREE.Vector3((n.x - CENTER_X) * X_SCALE, i * STEP_Y, -i * STEP_Z);
    const size = KIND_SIZE[n.kind];
    nodes.set(n.id, {
      node: n,
      base,
      anchor: base.clone().add(new THREE.Vector3(0, size.h * 0.5, 0)),
      labelAnchor: base.clone().add(new THREE.Vector3(0, size.h + 0.42, 0)),
    });
  }

  const edges: LayoutEdge[] = [];
  for (const e of model.edges) {
    const a = nodes.get(e.from);
    const b = nodes.get(e.to);
    if (!a || !b) continue;
    const sa = KIND_SIZE[a.node.kind];
    const sb = KIND_SIZE[b.node.kind];
    let p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3;

    if (Math.abs(a.base.z - b.base.z) < 0.01) {
      // Same terrace: a low bridge between the modules' side faces.
      const dir = Math.sign(b.base.x - a.base.x) || 1;
      p0 = a.anchor.clone().add(new THREE.Vector3(dir * sa.hw, -0.08, 0));
      p3 = b.anchor.clone().add(new THREE.Vector3(-dir * sb.hw, -0.08, 0));
      p1 = p0.clone().add(new THREE.Vector3(dir * 0.35, 0.28, 0));
      p2 = p3.clone().add(new THREE.Vector3(-dir * 0.35, 0.28, 0));
    } else {
      // Up the terraces: leave the back face, arc over the riser, enter the front face.
      const skip = Math.round(Math.abs(a.base.z - b.base.z) / STEP_Z);
      const lift = skip > 1 ? 1.25 : 0.5;
      p0 = a.anchor.clone().add(new THREE.Vector3(0, -0.04, -sa.hd));
      p3 = b.anchor.clone().add(new THREE.Vector3(0, -0.04, sb.hd));
      p1 = p0.clone().add(new THREE.Vector3(0, STEP_Y * skip * 0.6 + lift, -0.55 * skip));
      p2 = p3.clone().add(new THREE.Vector3(0, lift * 0.7, 0.7 * skip));
    }
    const edge: LayoutEdge = {
      key: pairKey(e.from, e.to),
      from: e.from,
      to: e.to,
      async: Boolean(e.async),
      curve: new THREE.CubicBezierCurve3(p0, p1, p2, p3),
    };
    edges.push(edge);
  }

  const last = layers[layers.length - 1];
  const center = new THREE.Vector3(0.1, (last ? last.top.y : 0) * 0.5 - 0.2, (last ? last.top.z : 0) * 0.5 + 0.1);
  const baseY = -SLAB.thickness - 0.28;

  return { nodes, edges, edgeByPair: new Map(edges.map((e) => [e.key, e])), layers, center, baseY };
}

/** Pick the flow mode that best explains a component. */
export function modeForNode(modes: FlowMode[], current: string, nodeId: string | null): string {
  if (!nodeId) return current;
  const cur = modes.find((m) => m.id === current);
  if (cur?.path.includes(nodeId)) return current;
  // Prefer a mode whose path ends at the node, then any mode containing it.
  return (
    modes.find((m) => m.path[m.path.length - 1] === nodeId)?.id ??
    modes.find((m) => m.path.includes(nodeId))?.id ??
    current
  );
}
