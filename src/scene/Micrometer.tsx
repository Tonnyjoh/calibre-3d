"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { PartId, Quality } from "@/shared/contract";
import { MILESTONES } from "@/shared/milestones";
import { useSceneStore } from "@/shared/store";
import { CX, CY, GAUGE_OPEN, NARROW_MAX_WIDTH, anatomyEmphasis, partOffset, gaugeClosing, gaugeVisible, milestoneIndex } from "@/lib/rig";
import { lerp } from "@/lib/math";
import type { SceneAssets } from "./assets";

interface Props {
  assets: SceneAssets;
  /** Material quality, fixed for the life of the model so no shader set is rebuilt at runtime. */
  quality: Quality;
  onMounted?: () => void;
}

function useMaterials(assets: SceneAssets, quality: Quality) {
  return useMemo(() => {
    const high = quality === "high";
    // Muted golden brass, between the first pass (#C79A4A, gold plastic) and the second (#AB814E, brown).
    const brass = (brushed: boolean) => {
      const m = new THREE.MeshPhysicalMaterial({
        color: "#C49A4A",
        // Not fully metallic: the base colour always contributes, so the brass cannot go brown when the
        // environment is dark where it reflects. Metalness 1 only shows what is reflected.
        metalness: 0.85,
        roughness: 0.36,
        clearcoat: 0.05,
        ...(brushed ? { normalMap: assets.brassNormal, normalScale: new THREE.Vector2(0.3, 0.3) } : {}),
      });
      if (high && brushed) m.anisotropy = 0.5;
      m.userData.gain = 1.0;
      return m;
    };
    // Longitudinal knurl ridges on the thimble.
    const knurl = () => {
      const m = brass(false);
      m.normalMap = assets.knurlNormal;
      m.normalScale = new THREE.Vector2(0.9, 0.9);
      return m;
    };
    const steel = () =>
      new THREE.MeshPhysicalMaterial({ color: "#D7D9DC", metalness: 1, roughness: 0.18, clearcoat: 0.3 });
    const mirror = () =>
      new THREE.MeshPhysicalMaterial({ color: "#E4E6E8", metalness: 1, roughness: 0.05, clearcoat: 0.3 });
    const chrome = () =>
      new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", metalness: 1, roughness: 0.28, map: assets.sleeveMap });
    const bevel = () =>
      new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", metalness: 1, roughness: 0.28, map: assets.thimbleMap });
    const glass = () =>
      new THREE.MeshPhysicalMaterial({
        color: "#DCEBF2",
        metalness: 0,
        roughness: 0.02,
        ior: 1.5,
        clearcoat: 1,
        ...(high ? { transmission: 1, thickness: 0.4 } : { transparent: true, opacity: 0.35 }),
      });
    const dial = () => new THREE.MeshPhysicalMaterial({ color: "#2A2A2C", metalness: 0.2, roughness: 0.6 });
    const m = {
      frame: brass(true),
      boss: brass(false),
      thimbleCap: brass(false),
      anvilSide: steel(),
      anvilFace: mirror(),
      spindleSide: steel(),
      spindleFace: mirror(),
      sleeve: chrome(),
      glass: glass(),
      dial: dial(),
      rim: steel(),
      bevel: bevel(),
      thimbleBody: knurl(),
      ratchet: brass(false),
      ratchetCap: brass(false),
      gauge: new THREE.MeshPhysicalMaterial({ color: "#C9CED4", metalness: 1, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05 }),
    };
    const parts: Record<PartId, THREE.MeshPhysicalMaterial[]> = {
      frame: [m.frame, m.boss],
      anvil: [m.anvilSide, m.anvilFace],
      spindle: [m.spindleSide, m.spindleFace],
      sleeve: [m.sleeve, m.glass, m.dial, m.rim],
      thimble: [m.bevel, m.thimbleBody, m.thimbleCap],
      ratchet: [m.ratchet, m.ratchetCap],
    };
    const roughened = [m.frame, m.boss, m.thimbleBody, m.thimbleCap, m.ratchet, m.ratchetCap];
    return { m, parts, roughened };
  }, [assets, quality]);
}

function useGeometries() {
  return useMemo(() => {
    const ringShape = new THREE.Shape();
    const rO = 1.8;
    const rI = 1.4;
    const a0 = (170 * Math.PI) / 180;
    const a1 = (370 * Math.PI) / 180;
    ringShape.moveTo(rO * Math.cos(a0), rO * Math.sin(a0));
    ringShape.absarc(0, 0, rO, a0, a1, false);
    ringShape.lineTo(rI * Math.cos(a1), rI * Math.sin(a1));
    ringShape.absarc(0, 0, rI, a1, a0, true);
    ringShape.closePath();
    const ring = new THREE.ExtrudeGeometry(ringShape, {
      depth: 0.5,
      bevelEnabled: true,
      bevelSize: 0.04,
      bevelThickness: 0.04,
      bevelSegments: 3,
      curveSegments: 64,
    });
    ring.translate(0, 0, -0.25);

    const axisCyl = (r: number, x0: number, x1: number, seg = 64) => {
      const g = new THREE.CylinderGeometry(r, r, x1 - x0, seg, 1);
      g.rotateZ(-Math.PI / 2);
      g.translate((x0 + x1) / 2, 0, 0);
      return g;
    };
    const axisLathe = (pts: [number, number][]) => {
      const g = new THREE.LatheGeometry(
        pts.map(([r, x]) => new THREE.Vector2(r, x)),
        96,
      );
      g.rotateZ(-Math.PI / 2);
      return g;
    };

    const dome = new THREE.SphereGeometry(0.3, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
    dome.rotateZ(-Math.PI / 2);
    dome.scale(1.2, 1, 1);
    dome.translate(5.5, 0, 0);

    return {
      ring,
      bossL: axisCyl(0.46, -1.95, -1.25),
      bossR: axisCyl(0.5, 1.25, 1.95),
      anvil: axisCyl(0.16, -2.1, -0.35),
      spindle: axisCyl(0.14, 0.15, 3.4),
      sleeve: axisCyl(0.28, 1.95, 4.35),
      bevel: axisLathe([
        [0.34, 3.0],
        [0.44, 3.45],
      ]),
      thimbleBody: axisCyl(0.44, 3.45, 4.9),
      ratchet: axisCyl(0.3, 4.9, 5.5),
      dome,
      gauge: new RoundedBoxGeometry(0.5, 0.9, 0.7, 5, 0.045),
    };
  }, []);
}


type Mats = ReturnType<typeof useMaterials>;

interface AnimateArgs {
  groups: Record<PartId, THREE.Group | null>;
  gauge: THREE.Mesh | null;
  mats: Mats;
  intensity: Record<PartId, number>;
  scene: THREE.Scene;
  delta: number;
  high: boolean;
  narrow: boolean;
}

/** Per-frame mutation of the model from the store. Kept outside the component on purpose. */
const OFFSET: { x: number; y: number } = { x: 0, y: 0 };

function animateModel({ groups, gauge, mats, intensity, scene, delta, high, narrow }: AnimateArgs) {
  const s = useSceneStore.getState();
  const closing = gaugeClosing(s.locals[1] ?? 0);
  const open = GAUGE_OPEN * (1 - closing);
  const ap = s.anatomyProgress;

  (Object.keys(groups) as PartId[]).forEach((id) => {
    const g = groups[id];
    if (!g) return;
    const moves = id === "spindle" || id === "thimble" || id === "ratchet";
    partOffset(id, ap, narrow, OFFSET);
    g.position.x = OFFSET.x + (moves ? open : 0);
    g.position.y = OFFSET.y;
  });
  if (groups.thimble) groups.thimble.rotation.x = open * 4 * Math.PI;

  if (gauge) {
    const v = gaugeVisible(s.flow);
    gauge.scale.setScalar(Math.max(v, 0.0001));
    gauge.visible = v > 0.01;
  }

  // Emphasis: the active milestone part stays at full intensity, others drop to 35 percent.
  const emphasis = s.reducedMotion ? (s.section === "anatomy" ? 1 : 0) : anatomyEmphasis(s.flow);
  const active = MILESTONES[milestoneIndex(ap)].part;
  const k = 1 - Math.exp(-Math.min(delta, 0.1) * 10);
  (Object.keys(mats.parts) as PartId[]).forEach((id) => {
    const target = id === active ? 1 : lerp(1, 0.5, emphasis);
    intensity[id] = lerp(intensity[id], target, k);
    mats.parts[id].forEach((m) => {
      if (!m.envMap && scene.environment) {
        m.envMap = scene.environment;
        m.needsUpdate = true;
      }
      m.envMapIntensity = intensity[id] * ((m.userData.gain as number | undefined) ?? 1);
    });
  });

  [mats.m.gauge].forEach((g) => {
    if (!g.envMap && scene.environment) {
      g.envMap = scene.environment;
      g.envMapIntensity = 1.0;
      g.needsUpdate = true;
    }
  });

  // Material section: the highlight travels across the brushing.
  const mp = s.locals[3] ?? 0;
  const rough = 0.36 + 0.1 * Math.sin(mp * Math.PI);
  mats.roughened.forEach((r) => {
    r.roughness = rough;
    if (high) r.anisotropyRotation = mp * Math.PI * 0.5;
  });
  scene.environmentRotation.y = (mp - 0.5) * 1.1;
}

const glassAngle = (35 * Math.PI) / 180;

export function Micrometer({ assets, quality, onMounted }: Props) {
  const mats = useMaterials(assets, quality);
  const geo = useGeometries();

  const groups = useRef<Record<PartId, THREE.Group | null>>({
    frame: null,
    anvil: null,
    spindle: null,
    sleeve: null,
    thimble: null,
    ratchet: null,
  });
  const gauge = useRef<THREE.Mesh>(null);
  const intensity = useRef<Record<PartId, number>>({
    frame: 1,
    anvil: 1,
    spindle: 1,
    sleeve: 1,
    thimble: 1,
    ratchet: 1,
  });

  useEffect(() => {
    return () => Object.values(mats.m).forEach((m) => m.dispose());
  }, [mats]);

  useEffect(() => {
    return () => {
      Object.values(geo).forEach((g) => g.dispose());
    };
  }, [geo]);

  useEffect(() => {
    onMounted?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((state, delta) => {
    animateModel({
      groups: groups.current,
      gauge: gauge.current,
      mats,
      intensity: intensity.current,
      scene: state.scene,
      delta,
      high: quality === "high",
      narrow: state.size.width <= NARROW_MAX_WIDTH,
    });
  });

  return (
    <group position={[-CX, -CY, 0]}>
      <group ref={(g) => {
          groups.current.frame = g;
        }}>
        <mesh geometry={geo.ring} material={mats.m.frame} />
        <mesh geometry={geo.bossL} material={mats.m.boss} />
        <mesh geometry={geo.bossR} material={mats.m.boss} />
      </group>
      <group ref={(g) => {
          groups.current.anvil = g;
        }}>
        {/* Cylinder groups: 0 side, 1 +x cap, 2 -x cap. The measuring face is the +x cap. */}
        <mesh geometry={geo.anvil} material={[mats.m.anvilSide, mats.m.anvilFace, mats.m.anvilSide]} />
      </group>
      <group ref={(g) => {
          groups.current.spindle = g;
        }}>
        <mesh geometry={geo.spindle} material={[mats.m.spindleSide, mats.m.spindleSide, mats.m.spindleFace]} />
      </group>
      <group ref={(g) => {
          groups.current.sleeve = g;
        }}>
        <mesh geometry={geo.sleeve} material={mats.m.sleeve} />
        <group
          position={[2.6, 0.275 * Math.sin(glassAngle), 0.275 * Math.cos(glassAngle)]}
          rotation={[Math.PI / 2 - glassAngle, 0, 0]}
        >
          <mesh material={mats.m.dial} position={[0, 0.005, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.02, 40]} />
          </mesh>
          <mesh material={mats.m.glass} position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.03, 40]} />
          </mesh>
          <mesh material={mats.m.rim} position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.16, 0.025, 12, 40]} />
          </mesh>
        </group>
      </group>
      <group ref={(g) => {
          groups.current.thimble = g;
        }}>
        <mesh geometry={geo.bevel} material={mats.m.bevel} />
        <mesh geometry={geo.thimbleBody} material={[mats.m.thimbleBody, mats.m.thimbleCap, mats.m.thimbleCap]} />
      </group>
      <group ref={(g) => {
          groups.current.ratchet = g;
        }}>
        <mesh geometry={geo.ratchet} material={mats.m.ratchet} />
        <mesh geometry={geo.dome} material={mats.m.ratchetCap} />
      </group>
      <mesh ref={gauge} geometry={geo.gauge} material={mats.m.gauge} position={[-0.1, 0, 0]} visible={false} />
    </group>
  );
}
