"use client";

/* eslint-disable react-hooks/immutability -- three.js materials, lights and overlay
   elements are mutated imperatively inside the R3F frame loop by design; routing
   per-frame values through React state would re-render 60 times a second. */

import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { ArchitectureModel, NodeKind } from "@/types";
import { KIND_SIZE, SLAB, buildLayout, pairKey, type LayoutNode, type SystemLayout } from "./layout";

/* ------------------------------------------------------------------ */
/* Public props                                                        */
/* ------------------------------------------------------------------ */

export interface SystemSceneProps {
  model: ArchitectureModel;
  dark: boolean;
  path: string[];
  selectedId: string | null;
  hoveredId: string | null;
  /** prefers-reduced-motion: no travelling packets, no parallax, instant camera moves. */
  reduced: boolean;
  /** "low" on small / touch devices: no real-time shadows, fewer packets. */
  quality: "high" | "low";
  /** Allow orbit dragging (off on touch so the page can scroll). */
  orbit: boolean;
  /** Shift of the framed model, as fractions of the canvas [x, y], to keep it clear of overlays. */
  viewShift: [number, number];
  /** Incremented to reset flow time and camera. */
  resetToken: number;
  /** Render only while visible. */
  active: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  labelRefs: MutableRefObject<Map<string, HTMLElement>>;
  stepRef: RefObject<HTMLElement | null>;
  onReady?: () => void;
}

/* ------------------------------------------------------------------ */
/* Palette & materials                                                 */
/* ------------------------------------------------------------------ */

interface Palette {
  bg: string;
  plinth: string;
  slab: string;
  slabEdge: string;
  pillar: string;
  module: string;
  moduleTop: string;
  moduleSelected: string;
  moduleDim: string;
  metal: string;
  connector: string;
  accent: string;
  shadow: string;
  envIntensity: number;
}

const PALETTES: Record<"dark" | "light", Palette> = {
  dark: {
    bg: "#111315",
    plinth: "#171b1d",
    slab: "#262d30",
    slabEdge: "#4a5659",
    pillar: "#262d30",
    module: "#4a5358",
    moduleTop: "#646f74",
    moduleSelected: "#4f5a52",
    moduleDim: "#2c3235",
    metal: "#8e999d",
    connector: "#556064",
    accent: "#a3d977",
    shadow: "#000000",
    envIntensity: 1.25,
  },
  light: {
    bg: "#f5f6f2",
    plinth: "#e2e6de",
    slab: "#eceee8",
    slabEdge: "#c9d0c5",
    pillar: "#d5dbd1",
    module: "#fafbf8",
    moduleTop: "#e1e6dc",
    moduleSelected: "#eef6e5",
    moduleDim: "#e6e9e3",
    metal: "#9aa49b",
    connector: "#b4bcb0",
    accent: "#5e9a39",
    shadow: "#26331f",
    envIntensity: 0.75,
  },
};

/** Geometries are created once and shared by every module. */
function useGeometries() {
  return useMemo(() => {
    const g = {
      slabStrip: new THREE.BoxGeometry(SLAB.width - 0.3, 0.018, 0.018),
      plinth: new RoundedBoxGeometry(SLAB.width + 1.2, 0.3, 1, 3, 0.1),
      // service
      serviceBody: new RoundedBoxGeometry(1.76, 0.42, 1.0, 4, 0.07),
      serviceTop: new RoundedBoxGeometry(1.46, 0.08, 0.72, 3, 0.03),
      serviceRim: new THREE.BoxGeometry(1.2, 0.035, 0.02),
      vent: new THREE.BoxGeometry(0.02, 0.2, 0.62),
      // guard (hexagonal gate)
      guardBody: new THREE.CylinderGeometry(0.5, 0.55, 0.5, 6),
      guardTop: new THREE.CylinderGeometry(0.36, 0.42, 0.1, 6),
      guardRim: new THREE.TorusGeometry(0.4, 0.022, 8, 6),
      // client terminal
      clientBase: new RoundedBoxGeometry(1.56, 0.14, 0.92, 3, 0.05),
      clientScreen: new RoundedBoxGeometry(1.36, 0.78, 0.07, 3, 0.03),
      clientFace: new THREE.PlaneGeometry(1.18, 0.6),
      // queue
      queueSlice: new RoundedBoxGeometry(1.36, 0.11, 0.84, 3, 0.04),
      // transaction chamber
      chamber: new THREE.CylinderGeometry(0.64, 0.68, 0.48, 48),
      chamberCap: new THREE.CylinderGeometry(0.5, 0.56, 0.08, 48),
      chamberBand: new THREE.TorusGeometry(0.72, 0.028, 10, 64),
      // database
      disk: new THREE.CylinderGeometry(0.52, 0.52, 0.17, 40),
      diskRim: new THREE.TorusGeometry(0.53, 0.018, 8, 48),
      // shared
      foot: new THREE.PlaneGeometry(1, 1),
      halo: new THREE.RingGeometry(0.98, 1.04, 64),
    };
    return g;
  }, []);
}
type Geometries = ReturnType<typeof useGeometries>;

/** Soft radial texture used as baked ambient occlusion under each module. */
function useAoTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
      g.addColorStop(0, "rgba(0,0,0,0.85)");
      g.addColorStop(0.55, "rgba(0,0,0,0.35)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

interface NodeMaterials {
  body: THREE.MeshStandardMaterial;
  top: THREE.MeshStandardMaterial;
  rim: THREE.MeshStandardMaterial;
  halo: THREE.MeshBasicMaterial;
}

/* ------------------------------------------------------------------ */
/* Modules                                                             */
/* ------------------------------------------------------------------ */

function ModuleGeometry({
  kind,
  isChamber,
  g,
  m,
  metal,
  shadows,
}: {
  kind: NodeKind;
  isChamber: boolean;
  g: Geometries;
  m: NodeMaterials;
  metal: THREE.Material;
  shadows: boolean;
}) {
  const cs = shadows;
  if (isChamber) {
    return (
      <group>
        <mesh geometry={g.chamber} material={m.body} position={[0, 0.24, 0]} castShadow={cs} receiveShadow />
        <mesh geometry={g.chamberCap} material={m.top} position={[0, 0.52, 0]} castShadow={cs} />
        <mesh geometry={g.chamberBand} material={m.rim} position={[0, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]} />
      </group>
    );
  }
  switch (kind) {
    case "client":
      return (
        <group>
          <mesh geometry={g.clientBase} material={m.body} position={[0, 0.07, 0]} castShadow={cs} receiveShadow />
          <group position={[0, 0.55, -0.22]} rotation={[-0.16, 0, 0]}>
            <mesh geometry={g.clientScreen} material={m.body} castShadow={cs} />
            <mesh geometry={g.clientFace} material={m.top} position={[0, 0, 0.037]} />
          </group>
          <mesh geometry={g.serviceRim} material={m.rim} position={[0, 0.1, 0.47]} scale={[0.6, 1, 1]} />
        </group>
      );
    case "guard":
      return (
        <group>
          <mesh geometry={g.guardBody} material={m.body} position={[0, 0.25, 0]} castShadow={cs} receiveShadow />
          <mesh geometry={g.guardTop} material={m.top} position={[0, 0.55, 0]} castShadow={cs} />
          <mesh geometry={g.guardRim} material={m.rim} position={[0, 0.61, 0]} rotation={[Math.PI / 2, 0, Math.PI / 6]} />
        </group>
      );
    case "async":
      return (
        <group>
          {[0, 1, 2].map((i) => (
            <mesh
              key={i}
              geometry={g.queueSlice}
              material={i === 2 ? m.top : m.body}
              position={[i * 0.05 - 0.05, 0.06 + i * 0.16, -i * 0.04]}
              castShadow={cs}
              receiveShadow
            />
          ))}
          <mesh geometry={g.serviceRim} material={m.rim} position={[0, 0.06, 0.43]} scale={[0.8, 1, 1]} />
        </group>
      );
    case "data":
      return (
        <group>
          {[0, 1, 2].map((i) => (
            <group key={i} position={[0, 0.09 + i * 0.22, 0]}>
              <mesh geometry={g.disk} material={i === 2 ? m.top : m.body} castShadow={cs} receiveShadow />
              {i < 2 && <mesh geometry={g.diskRim} material={m.rim} position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]} />}
            </group>
          ))}
        </group>
      );
    case "service":
    default:
      return (
        <group>
          <mesh geometry={g.serviceBody} material={m.body} position={[0, 0.21, 0]} castShadow={cs} receiveShadow />
          <mesh geometry={g.serviceTop} material={m.top} position={[0, 0.46, 0]} castShadow={cs} />
          <mesh geometry={g.serviceRim} material={m.rim} position={[0, 0.24, 0.505]} />
          {[-0.74, 0.74].map((x) => (
            <mesh key={x} geometry={g.vent} material={metal} position={[x, 0.21, 0]} />
          ))}
        </group>
      );
  }
}

function Module({
  ln,
  g,
  m,
  metal,
  aoMaterial,
  shadows,
  onSelect,
  onHover,
}: {
  ln: LayoutNode;
  g: Geometries;
  m: NodeMaterials;
  metal: THREE.Material;
  aoMaterial: THREE.Material;
  shadows: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const { node, base } = ln;
  const size = KIND_SIZE[node.kind];
  const isChamber = node.id === "dbtx";
  return (
    <group
      position={base}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta < 6) onSelect(node.id);
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        onHover(node.id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = "";
      }}
    >
      {/* baked contact occlusion */}
      <mesh
        geometry={g.foot}
        material={aoMaterial}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.004, 0]}
        scale={[size.hw * 2 + 0.7, size.hd * 2 + 0.6, 1]}
      />
      {/* selection halo */}
      <mesh
        geometry={g.halo}
        material={m.halo}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.008, 0]}
        scale={[size.hw + 0.18, size.hd + 0.3, 1]}
      />
      <ModuleGeometry kind={node.kind} isChamber={isChamber} g={g} m={m} metal={metal} shadows={shadows} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Terraces                                                            */
/* ------------------------------------------------------------------ */

function Terraces({ layout, g, p, shadows }: { layout: SystemLayout; g: Geometries; p: Palette; shadows: boolean }) {
  const mats = useMemo(
    () => ({
      slab: new THREE.MeshStandardMaterial({ color: p.slab, roughness: 0.82, metalness: 0.08 }),
      riser: new THREE.MeshStandardMaterial({ color: p.pillar, roughness: 0.7, metalness: 0.2 }),
      strip: new THREE.MeshStandardMaterial({ color: p.slabEdge, roughness: 0.5, metalness: 0.3 }),
      plinth: new THREE.MeshStandardMaterial({ color: p.plinth, roughness: 0.9, metalness: 0.05 }),
    }),
    [p],
  );
  // Each terrace is a solid step reaching down to the plinth.
  const blocks = useMemo(
    () =>
      layout.layers.map((l) => {
        const h = l.top.y - layout.baseY;
        return { l, h, geo: new RoundedBoxGeometry(SLAB.width, h, SLAB.depth, 3, 0.06) };
      }),
    [layout],
  );
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);
  useEffect(() => () => blocks.forEach((b) => b.geo.dispose()), [blocks]);

  const first = layout.layers[0];
  const last = layout.layers[layout.layers.length - 1];
  const zFront = (first?.top.z ?? 0) + SLAB.depth / 2 + 0.7;
  const zBack = (last?.top.z ?? 0) - SLAB.depth / 2 - 0.5;

  return (
    <group>
      {blocks.map(({ l, h, geo }) => (
        <group key={l.id}>
          <mesh
            geometry={geo}
            material={[mats.riser, mats.riser, mats.slab, mats.riser, mats.riser, mats.riser]}
            position={[0, layout.baseY + h / 2, l.top.z]}
            receiveShadow
            castShadow={shadows}
          />
          {/* lit edge strip along each step's nose */}
          <mesh geometry={g.slabStrip} material={mats.strip} position={[0, l.top.y - 0.04, l.top.z + SLAB.depth / 2 + 0.004]} />
        </group>
      ))}
      <mesh
        geometry={g.plinth}
        material={mats.plinth}
        position={[0, layout.baseY - 0.15, (zFront + zBack) / 2]}
        scale={[1, 1, zFront - zBack]}
        receiveShadow
      />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Connectors                                                          */
/* ------------------------------------------------------------------ */

function Connectors({
  layout,
  materials,
}: {
  layout: SystemLayout;
  materials: Map<string, THREE.MeshStandardMaterial>;
}) {
  const tubes = useMemo(
    () => layout.edges.map((e) => ({ e, geo: new THREE.TubeGeometry(e.curve, 64, e.async ? 0.022 : 0.032, 10, false) })),
    [layout],
  );
  useEffect(() => () => tubes.forEach((t) => t.geo.dispose()), [tubes]);
  return (
    <group>
      {tubes.map(({ e, geo }) => {
        const mat = materials.get(e.key);
        return mat ? <mesh key={e.key} geometry={geo} material={mat} /> : null;
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Data flow                                                           */
/* ------------------------------------------------------------------ */

/** Fixed data-flow speed relative to the original timing. Not user-configurable. */
export const DATA_FLOW_SPEED = 0.75;
const TRAVEL = 1.0;
const DWELL = 0.32;
const UNIT = TRAVEL + DWELL;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function DataFlow({
  layout,
  path,
  count,
  heat,
  edgeHeat,
  stepRef,
  accent,
  leadRef,
}: {
  layout: SystemLayout;
  path: string[];
  count: number;
  heat: Map<string, number>;
  edgeHeat: Map<string, number>;
  stepRef: RefObject<HTMLElement | null>;
  accent: string;
  leadRef: MutableRefObject<THREE.Vector3 | null>;
}) {
  const segments = useMemo(
    () =>
      path
        .slice(1)
        .map((to, i) => layout.edgeByPair.get(pairKey(path[i] ?? "", to)))
        .filter((e): e is NonNullable<typeof e> => Boolean(e)),
    [layout, path],
  );
  const cycle = segments.length * UNIT + 0.5;
  const time = useRef(0);
  const phases = useRef<number[]>([]);
  const packets = useRef<Array<THREE.Group | null>>([]);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  const mats = useMemo(
    () => ({
      core: new THREE.MeshBasicMaterial({ color: accent }),
      halo: new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    }),
    [accent],
  );
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  // Changing the explained path keeps the clock running: no restart, packets
  // simply continue on the new route.

  const labelOf = (id: string) => layout.nodes.get(id)?.node.label ?? id;

  useFrame((_, dt) => {
    // Delta-time based, so the speed is the same at any frame rate.
    time.current += Math.min(dt, 0.05) * DATA_FLOW_SPEED;
    let lead: THREE.Vector3 | null = null;
    for (let k = 0; k < count; k++) {
      const grp = packets.current[k];
      if (!grp) continue;
      const t = (((time.current + (k * cycle) / count) % cycle) + cycle) % cycle;
      const i = Math.floor(t / UNIT);
      const local = t - i * UNIT;
      const seg = segments[i];
      let phase = -1;
      if (!seg) {
        grp.visible = false;
      } else if (local < TRAVEL) {
        seg.curve.getPointAt(ease(local / TRAVEL), tmp);
        grp.position.copy(tmp);
        grp.visible = true;
        grp.scale.setScalar(1);
        edgeHeat.set(seg.key, 1);
        phase = i * 2;
        if (!lead) lead = grp.position;
      } else {
        // The packet has entered the module.
        grp.visible = false;
        phase = i * 2 + 1;
      }
      const prev = phases.current[k];
      if (prev !== phase && seg) {
        if (phase % 2 === 1) {
          heat.set(seg.to, 1);
          if (k === 0 && stepRef.current) stepRef.current.textContent = labelOf(seg.to);
        } else if (phase === 0) {
          heat.set(seg.from, 1);
          if (k === 0 && stepRef.current) stepRef.current.textContent = labelOf(seg.from);
        }
      }
      phases.current[k] = phase;
    }
    leadRef.current = lead;
  });

  return (
    <group>
      {Array.from({ length: count }, (_, k) => (
        <group
          key={k}
          ref={(el) => {
            packets.current[k] = el;
          }}
          visible={false}
        >
          <mesh geometry={PACKET_GEO.core} material={mats.core} />
          <mesh geometry={PACKET_GEO.halo} material={mats.halo} />
        </group>
      ))}
    </group>
  );
}
const PACKET_GEO = {
  core: new THREE.SphereGeometry(0.1, 20, 20),
  halo: new THREE.SphereGeometry(0.24, 16, 16),
};

/* ------------------------------------------------------------------ */
/* Camera direction                                                    */
/* ------------------------------------------------------------------ */

interface ControlsLike {
  target: THREE.Vector3;
  update: () => void;
}

const UP = new THREE.Vector3(0, 1, 0);
const DEFAULT_DIR = new THREE.Vector3(0.36, 0.56, 0.75).normalize();
const DEFAULT_DIST = 21;
/** Pull the camera back on narrow stages so the whole model stays in frame. */
const fitFactor = (aspect: number) => Math.max(1, Math.pow(1.25 / Math.max(aspect, 0.4), 0.72));

function CameraDirector({
  layout,
  selectedId,
  resetToken,
  reduced,
  controlsRef,
}: {
  layout: SystemLayout;
  selectedId: string | null;
  resetToken: number;
  reduced: boolean;
  controlsRef: MutableRefObject<ControlsLike | null>;
}) {
  const goal = useRef<{ target: THREE.Vector3; dist: number; dir: THREE.Vector3 | null } | null>(null);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));

  useEffect(() => {
    const base = layout.center.clone();
    const node = selectedId ? layout.nodes.get(selectedId) : undefined;
    // Focus: move most of the way to the component but keep the system in frame,
    // with a slight zoom and a small, consistent swing toward its side.
    const target = node ? base.lerp(node.anchor, 0.62) : base;
    const dir = DEFAULT_DIR.clone();
    if (node) dir.applyAxisAngle(UP, -node.base.x * 0.035).normalize();
    goal.current = {
      target,
      dist: DEFAULT_DIST * fitFactor(aspect) * (node ? 0.7 : 1),
      dir,
    };
  }, [layout, selectedId, resetToken, aspect]);

  const desired = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const g = goal.current;
    const controls = controlsRef.current;
    if (!g || !controls) return;
    const cam = state.camera;
    const k = reduced ? 1 : 1 - Math.pow(0.045, dt);
    controls.target.lerp(g.target, k);
    if (g.dir) dir.copy(g.dir);
    else dir.copy(cam.position).sub(controls.target).normalize();
    desired.copy(controls.target).addScaledVector(dir, g.dist);
    cam.position.lerp(desired, k);
    controls.update();
    if (cam.position.distanceTo(desired) < 0.01 && controls.target.distanceTo(g.target) < 0.01) goal.current = null;
  });
  return null;
}

/** Subtle pointer parallax applied to the model, not the camera. */
function Parallax({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    const k = 1 - Math.pow(0.02, dt);
    const tx = enabled ? state.pointer.x * 0.05 : 0;
    const ty = enabled ? -state.pointer.y * 0.025 : 0;
    g.rotation.y += (tx - g.rotation.y) * k;
    g.rotation.x += (ty - g.rotation.x) * k;
  });
  return <group ref={ref}>{children}</group>;
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

function Scene(props: SystemSceneProps) {
  const { model, dark, path, selectedId, hoveredId, reduced, quality, labelRefs } = props;
  const p = dark ? PALETTES.dark : PALETTES.light;
  const shadows = quality === "high";
  const layout = useMemo(() => buildLayout(model), [model]);
  const g = useGeometries();
  const ao = useAoTexture();
  useEffect(() => () => Object.values(g).forEach((geo) => geo.dispose()), [g]);
  useEffect(() => () => ao.dispose(), [ao]);

  const heat = useMemo(() => new Map<string, number>(), []);
  const edgeHeat = useMemo(() => new Map<string, number>(), []);
  const leadRef = useRef<THREE.Vector3 | null>(null);
  const controlsRef = useRef<ControlsLike | null>(null);
  const accentLight = useRef<THREE.PointLight>(null);
  const rootRef = useRef<THREE.Group>(null);

  // Per-node and per-edge materials (state is expressed through them).
  const nodeMats = useMemo(() => {
    const map = new Map<string, NodeMaterials>();
    for (const n of model.nodes) {
      map.set(n.id, {
        body: new THREE.MeshStandardMaterial({ color: p.module, roughness: 0.42, metalness: 0.38 }),
        top: new THREE.MeshStandardMaterial({ color: p.moduleTop, roughness: 0.3, metalness: 0.55 }),
        rim: new THREE.MeshStandardMaterial({ color: p.accent, emissive: p.accent, emissiveIntensity: 0.1, roughness: 0.45 }),
        halo: new THREE.MeshBasicMaterial({ color: p.accent, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
      });
    }
    return map;
  }, [model.nodes, p]);
  const edgeMats = useMemo(() => {
    const map = new Map<string, THREE.MeshStandardMaterial>();
    for (const e of layout.edges) {
      map.set(e.key, new THREE.MeshStandardMaterial({ color: p.connector, emissive: p.accent, emissiveIntensity: 0, roughness: 0.35, metalness: 0.5 }));
    }
    return map;
  }, [layout, p]);
  const shared = useMemo(
    () => ({
      metal: new THREE.MeshStandardMaterial({ color: p.metal, roughness: 0.25, metalness: 0.85 }),
      ao: new THREE.MeshBasicMaterial({ map: ao, transparent: true, opacity: dark ? 0.75 : 0.32, depthWrite: false, color: p.shadow }),
    }),
    [p, ao, dark],
  );
  useEffect(
    () => () => {
      nodeMats.forEach((m) => Object.values(m).forEach((x) => x.dispose()));
      edgeMats.forEach((m) => m.dispose());
      Object.values(shared).forEach((m) => m.dispose());
    },
    [nodeMats, edgeMats, shared],
  );

  // Express selection / hover / active path through material state.
  const focus = selectedId ?? hoveredId;
  const related = useMemo(() => {
    const set = new Set<string>();
    if (!focus) return set;
    set.add(focus);
    for (const e of layout.edges) {
      if (e.from === focus) set.add(e.to);
      if (e.to === focus) set.add(e.from);
    }
    return set;
  }, [focus, layout]);
  const pathSet = useMemo(() => new Set(path), [path]);
  const pathEdges = useMemo(() => new Set(path.slice(1).map((to, i) => pairKey(path[i] ?? "", to))), [path]);

  useEffect(() => {
    const selCol = new THREE.Color(p.moduleSelected);
    for (const [id, m] of nodeMats) {
      const selected = id === selectedId;
      const hovered = id === hoveredId;
      const dim = selectedId !== null && !related.has(id);
      m.body.color.set(selected ? selCol : dim ? p.moduleDim : p.module);
      m.top.color.set(dim ? p.moduleDim : p.moduleTop);
      m.body.emissive.set(p.accent);
      m.body.emissiveIntensity = 0;
      m.rim.userData.base = selected ? 0.75 : hovered ? 0.5 : related.has(id) ? 0.35 : pathSet.has(id) ? 0.22 : dim ? 0.02 : 0.06;
      m.halo.userData.on = selected ? 0.7 : hovered ? 0.3 : 0;
    }
    for (const [key, m] of edgeMats) {
      const [a, b] = key.split(">");
      const touchesFocus = focus !== null && (a === focus || b === focus);
      m.userData.base = touchesFocus ? 0.32 : pathEdges.has(key) ? (reduced ? 0.2 : 0.1) : 0;
      m.color.set(touchesFocus || pathEdges.has(key) ? p.metal : p.connector);
      m.opacity = 1;
    }
  }, [nodeMats, edgeMats, selectedId, hoveredId, related, pathSet, pathEdges, focus, p, reduced]);

  // Per-frame: decay pulses, apply them, move the accent light, place labels.
  const v = useMemo(() => new THREE.Vector3(), []);
  const lightGoal = useMemo(() => new THREE.Vector3(), []);
  const firstFrame = useRef(true);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    for (const [id, m] of nodeMats) {
      const h = Math.max(0, (heat.get(id) ?? 0) - dt * 1.7);
      heat.set(id, h);
      const base = (m.rim.userData.base as number | undefined) ?? 0.12;
      m.rim.emissiveIntensity = base + h * 0.7;
      m.body.emissiveIntensity = h * 0.035;
      const on = (m.halo.userData.on as number | undefined) ?? 0;
      const pulse = reduced ? 1 : 0.75 + 0.25 * Math.sin(t * 2.4);
      m.halo.opacity += (on * 0.6 * pulse - m.halo.opacity) * Math.min(1, dt * 8);
    }
    for (const [key, m] of edgeMats) {
      const h = Math.max(0, (edgeHeat.get(key) ?? 0) - dt * 1.6);
      edgeHeat.set(key, h);
      const base = (m.userData.base as number | undefined) ?? 0;
      m.emissiveIntensity = base + h * 0.55;
    }

    // Green accent light: on the selected module, otherwise follows the lead packet.
    const light = accentLight.current;
    if (light) {
      const sel = selectedId ? layout.nodes.get(selectedId) : undefined;
      if (sel) lightGoal.copy(sel.anchor).add(v.set(0, 1.1, 0.6));
      else if (leadRef.current) lightGoal.copy(leadRef.current).add(v.set(0, 0.6, 0.3));
      light.position.lerp(lightGoal, Math.min(1, dt * 6));
      const want = sel ? 2.2 : leadRef.current ? 0.9 : 0;
      light.intensity += (want - light.intensity) * Math.min(1, dt * 5);
    }

    // Project labels into the overlay (direct DOM writes, no React state).
    const { width, height } = state.size;
    const root = rootRef.current;
    for (const [id, el] of labelRefs.current) {
      const anchor = id.startsWith("layer:")
        ? layout.layers.find((l) => `layer:${l.id}` === id)?.labelAnchor
        : layout.nodes.get(id)?.labelAnchor;
      if (!anchor) continue;
      v.copy(anchor);
      if (root) v.applyMatrix4(root.matrixWorld);
      v.project(state.camera);
      if (v.z > 1) {
        el.style.opacity = "0";
        continue;
      }
      const x = (v.x * 0.5 + 0.5) * width;
      const y = (-v.y * 0.5 + 0.5) * height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (firstFrame.current || el.style.opacity !== "1") el.style.opacity = "1";
    }
    if (firstFrame.current) {
      firstFrame.current = false;
      props.onReady?.();
    }
  });

  // Reduced motion: no travelling packets; the explained path is shown statically.
  const count = reduced ? 0 : quality === "low" ? 2 : 3;
  const fit = useThree((s) => fitFactor(s.size.width / Math.max(1, s.size.height)));

  return (
    <>
      <fog attach="fog" args={[p.bg, 18 * fit, 36 * fit]} />

      {/* Lighting: soft fill, a shadow-casting key, a cool rim and a green accent. */}
      <hemisphereLight args={[dark ? "#dfe7e3" : "#ffffff", dark ? "#0c0e0f" : "#c9cfc5", dark ? 0.75 : 0.9]} />
      <directionalLight
        position={[-7, 12, 8]}
        intensity={dark ? 2.6 : 1.7}
        castShadow={shadows}
        shadow-mapSize={[1536, 1536]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={40}
      >
        <object3D attach="target" position={[0, 1, -5]} />
      </directionalLight>
      <directionalLight position={[6, 5, -16]} intensity={dark ? 0.7 : 0.4} color={dark ? "#dfe8f0" : "#ffffff"} />
      <pointLight ref={accentLight} color={p.accent} intensity={0} distance={5} decay={1.6} />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={p.envIntensity * 2.2} position={[0, 6, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[14, 6, 1]} />
        <Lightformer form="rect" intensity={p.envIntensity} position={[-8, 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={p.envIntensity * 0.8} position={[8, 3, -6]} rotation={[0, -Math.PI / 2, 0]} scale={[10, 3, 1]} />
        <Lightformer form="ring" color={p.accent} intensity={0.15} position={[0, 4, -12]} scale={3} />
      </Environment>

      <Parallax enabled={!reduced && props.orbit}>
        <group ref={rootRef}>
          <Terraces layout={layout} g={g} p={p} shadows={shadows} />
          <Connectors layout={layout} materials={edgeMats} />
          {[...layout.nodes.values()].map((ln) => {
            const m = nodeMats.get(ln.node.id);
            return m ? (
              <Module
                key={ln.node.id}
                ln={ln}
                g={g}
                m={m}
                metal={shared.metal}
                aoMaterial={shared.ao}
                shadows={shadows}
                onSelect={props.onSelect}
                onHover={props.onHover}
              />
            ) : null;
          })}
          <DataFlow
            layout={layout}
            path={path}
            count={count}
            heat={heat}
            edgeHeat={edgeHeat}
            stepRef={props.stepRef}
            accent={p.accent}
            leadRef={leadRef}
          />
        </group>
      </Parallax>

      {shadows && (
        <ContactShadows
          position={[0, layout.baseY - 0.29, layout.center.z]}
          scale={[16, 18]}
          blur={2.6}
          opacity={dark ? 0.7 : 0.35}
          far={4}
          resolution={512}
          frames={1}
          color={p.shadow}
        />
      )}

      <OrbitControls
        ref={(c: unknown) => {
          controlsRef.current = (c as ControlsLike | null) ?? null;
        }}
        makeDefault
        target={layout.center}
        enablePan={false}
        enableZoom={false}
        enableRotate={props.orbit}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.45}
        minPolarAngle={0.62}
        maxPolarAngle={1.18}
        minAzimuthAngle={-0.15}
        maxAzimuthAngle={1.0}
      />
      <CameraDirector
        layout={layout}
        selectedId={selectedId}
        resetToken={props.resetToken}
        reduced={reduced}
        controlsRef={controlsRef}
      />
    </>
  );
}

/** Shifts the projection window so the model is framed beside overlays. */
function ViewShift({ shift }: { shift: [number, number] }) {
  const camera = useThree((s) => s.camera);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const [sx, sy] = shift;
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    // Positive x moves the model right, positive y moves it up.
    camera.setViewOffset(width, height, -sx * width, sy * height, width, height);
    camera.updateProjectionMatrix();
    return () => {
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };
  }, [camera, width, height, sx, sy]);
  return null;
}

export default function SystemScene(props: SystemSceneProps) {
  const initial = useMemo(() => {
    const layout = buildLayout(props.model);
    return layout.center.clone().addScaledVector(DEFAULT_DIR, DEFAULT_DIST);
    // Initial camera only; later moves are animated by CameraDirector.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={props.active ? "always" : "never"}
      shadows={props.quality === "high" ? "percentage" : false}
      dpr={props.quality === "high" ? [1, 1.75] : [1, 1.4]}
      camera={{ position: initial.toArray(), fov: 30, near: 0.5, far: 80 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onPointerMissed={() => props.onHover(null)}
      style={{ touchAction: props.orbit ? "none" : "pan-y" }}
    >
      <Scene {...props} />
      <ViewShift shift={props.viewShift} />
    </Canvas>
  );
}
