"use client";

import { Suspense, memo, useCallback, useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, PerformanceMonitor, useProgress } from "@react-three/drei";
import { useSceneStore } from "@/shared/store";
import { EXPLODE_OFFSET, NARROW_MAX_WIDTH, computePose, explodeOffset, type Inputs, type Pose } from "@/lib/rig";
import { clamp } from "@/lib/math";
import { Micrometer } from "./Micrometer";
import { buildAssets, disposeAssets, finishFirstFrame, type AssetOptions, type SceneAssets } from "./assets";

const IDLE_SPEED = 0.05;
/** The idle motion sways around the hero pose instead of turning for good, so the lighting stays flattering. */
const IDLE_AMPLITUDE = 0.35;
const SHADOW_MIN_FRAMES = 15;

export interface SceneProps {
  /** Owned by the page: "demand" while the tab is hidden once the first frame has rendered. */
  frameloop: "always" | "demand";
  numeral: AssetOptions;
}

/** Mutable signature of the pose, read by the shadow so it re-renders only when the pose really changed. */
interface ShadowSig {
  value: number;
}

let sharedAssets: SceneAssets | null = null;

const Models = memo(function Models({
  quality,
  numeral,
  onMounted,
}: {
  quality: "high" | "low";
  numeral: AssetOptions;
  onMounted: () => void;
}) {
  const [assets, setAssets] = useState<SceneAssets | null>(sharedAssets);
  useEffect(() => {
    let alive = true;
    buildAssets(numeral)
      .then((a) => {
        sharedAssets = a;
        if (alive) setAssets(a);
      })
      .catch(() => {
        if (alive) useSceneStore.getState().fallBackToPoster();
      });
    return () => {
      alive = false;
    };
  }, [numeral]);
  if (!assets) return null;
  return <Micrometer assets={assets} quality={quality} onMounted={onMounted} />;
});

function BlobShadow({ numeral }: { numeral: AssetOptions }) {
  const [tex, setTex] = useState<THREE.Texture | null>(sharedAssets?.blob ?? null);
  useEffect(() => {
    if (tex) return;
    buildAssets(numeral)
      .then((a) => setTex(a.blob))
      .catch(() => {});
  }, [tex, numeral]);
  if (!tex) return null;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.3, 0]} scale={[9, 4.5, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} transparent opacity={0.18} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/**
 * Contact shadow on the high quality path. drei renders it for `frames` frames after each render of this
 * component, so it is re-armed only when the pose signature changes. Only this component re-renders.
 */
function Shadow({ sig }: { sig: RefObject<ShadowSig> }) {
  const [, setTick] = useState(0);
  const last = useRef(-1);
  const wait = useRef(0);
  useFrame(() => {
    wait.current += 1;
    // At most one re-arm every SHADOW_MIN_FRAMES frames, and only if the coarse signature changed.
    if (wait.current >= SHADOW_MIN_FRAMES && sig.current.value !== last.current) {
      wait.current = 0;
      last.current = sig.current.value;
      setTick((t) => t + 1);
    }
  });
  const explode = Math.abs(explodeOffset("ratchet", useSceneStore.getState().anatomyProgress) / EXPLODE_OFFSET.ratchet);
  return (
    <ContactShadows
      position={[0, -1.3, 0]}
      opacity={0.18 * (1 - 0.7 * explode)}
      blur={3}
      scale={22}
      far={4}
      resolution={512}
      color="#1C1B18"
      frames={2}
    />
  );
}

const Rig = memo(function Rig({
  materialQuality,
  softShadows,
  numeral,
}: {
  materialQuality: "high" | "low";
  softShadows: boolean;
  numeral: AssetOptions;
}) {
  const group = useRef<THREE.Group>(null);
  const yawGroup = useRef<THREE.Group>(null);
  const cur = useRef<Pose | null>(null);
  const target = useRef<Pose>({ dist: 0, yaw: 0, elev: 0, azimuth: 0, roll: 0, lookX: 0, lookY: 0, sx: 0, sy: 0, scale: 1 });
  const input = useRef<Inputs>({
    flow: 0,
    locals: [],
    anatomyProgress: 0,
    aspect: 1,
    narrow: false,
    reducedMotion: false,
  });
  const idle = useRef({ angle: 0, weight: 0 });
  const frames = useRef(0);
  const ready = useRef(false);
  const sig = useRef<ShadowSig>({ value: 0 });
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera3 = useThree((s) => s.camera);

  // Called once the model is mounted: compile its shaders before the first counted frame.
  const onModelMounted = useCallback(() => {
    const done = () => {
      ready.current = true;
    };
    const compile = (gl as unknown as { compileAsync?: (s: THREE.Scene, c: THREE.Camera) => Promise<unknown> })
      .compileAsync;
    if (compile) compile.call(gl, scene, camera3).then(done, done);
    else {
      try {
        gl.compile(scene, camera3);
      } finally {
        done();
      }
    }
  }, [gl, scene, camera3]);

  useFrame((state, rawDelta) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const size = state.size;
    const delta = Math.min(rawDelta, 0.1);
    const s = useSceneStore.getState();
    const inp = input.current;
    inp.flow = s.flow;
    inp.locals = s.locals;
    inp.anatomyProgress = s.anatomyProgress;
    inp.aspect = size.width / size.height;
    inp.narrow = size.width <= NARROW_MAX_WIDTH;
    inp.reducedMotion = s.reducedMotion;
    const tg = computePose(inp, target.current);
    if (!cur.current) cur.current = { ...tg };
    else if (s.reducedMotion) Object.assign(cur.current, tg);
    else {
      const k = 1 - Math.exp(-delta * 12);
      const c = cur.current;
      c.dist += (tg.dist - c.dist) * k;
      c.yaw += (tg.yaw - c.yaw) * k;
      c.elev += (tg.elev - c.elev) * k;
      c.azimuth += (tg.azimuth - c.azimuth) * k;
      c.roll += (tg.roll - c.roll) * k;
      c.lookX += (tg.lookX - c.lookX) * k;
      c.lookY += (tg.lookY - c.lookY) * k;
      c.sx += (tg.sx - c.sx) * k;
      c.sy += (tg.sy - c.sy) * k;
      c.scale += (tg.scale - c.scale) * k;
    }
    const p = cur.current;

    const idleOn = !s.reducedMotion && (s.progress < 0.004 || s.flow > 4.85);
    idle.current.weight += ((idleOn ? 1 : 0) - idle.current.weight) * (1 - Math.exp(-delta * 4));
    if (idleOn) idle.current.angle += delta * IDLE_SPEED;

    camera.fov = 30;
    camera.position.set(
      p.lookX + p.dist * Math.sin(p.azimuth) * Math.cos(p.elev),
      p.lookY + p.dist * Math.sin(p.elev),
      p.dist * Math.cos(p.azimuth) * Math.cos(p.elev),
    );
    camera.lookAt(p.lookX, p.lookY, 0);
    camera.rotateZ(-p.roll);
    if (Math.abs(p.sx) > 1e-4 || Math.abs(p.sy) > 1e-4) {
      camera.setViewOffset(size.width, size.height, -p.sx * size.width, p.sy * size.height, size.width, size.height);
    } else camera.clearViewOffset();
    camera.updateProjectionMatrix();

    const yaw = p.yaw + IDLE_AMPLITUDE * Math.sin(idle.current.angle / IDLE_AMPLITUDE) * idle.current.weight;
    if (group.current) group.current.scale.setScalar(Math.max(p.scale, 0.01));
    if (yawGroup.current) yawGroup.current.rotation.y = yaw;

    if (!softShadows) {
      sig.current.value =
        Math.round(yaw * 10) * 1e8 +
        Math.round(s.anatomyProgress * 30) * 1e4 +
        Math.round(s.flow * 8) +
        Math.round(p.scale * 20) * 1e6;
    }

    if (!ready.current) return;
    frames.current += 1;
    if (frames.current === 3) {
      finishFirstFrame();
      useSceneStore.getState().setLoad({ loadProgress: 1, loaded: true });
    }
  });

  return (
    <group ref={group}>
      {!softShadows ? <Shadow sig={sig} /> : <BlobShadow numeral={numeral} />}
      <group ref={yawGroup}>
        <Models quality={materialQuality} numeral={numeral} onMounted={onModelMounted} />
      </group>
      {!softShadows ? <directionalLight position={[-4, 6, 3]} intensity={0.5} /> : null}
    </group>
  );
});

function Lights() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#a39d90"]} />
      <Lightformer form="rect" intensity={4.6} color="#FFE9C8" position={[-5, 5, 3]} scale={[9, 6, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.8} color="#FFE2B8" position={[-8, 0, 3]} scale={[1.6, 8, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={3.2} color="#E6EEF7" position={[6, 1, 2]} scale={[1.4, 10, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.8} color="#FFFFFF" position={[0, -3, 5]} scale={[12, 2, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.8} color="#F4F6F8" position={[0, -0.5, 9]} scale={[16, 1.2, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.8} color="#F3F0EA" position={[0, 2, -8]} scale={[20, 8, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.7} color="#EFE8DA" position={[0, -6, 0]} rotation-x={Math.PI / 2} scale={[20, 20, 1]} />
      <Lightformer form="rect" intensity={1.1} color="#F3F0EA" position={[0, 7, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} />
    </Environment>
  );
}

/**
 * Mirrors drei's real loader progress into the page store. Progress is the share of registered work
 * done (five texture steps plus the first rendered frame). Time spent downloading the scene chunk is
 * not counted, so the bar starts when the scene code arrives.
 */
function ProgressBridge() {
  const progress = useProgress((s) => s.progress);
  useEffect(() => {
    if (useSceneStore.getState().loaded) return;
    useSceneStore.getState().setLoad({ loadProgress: clamp(progress / 100) * 0.98 });
  }, [progress]);
  return null;
}

export default function Scene({ frameloop, numeral }: SceneProps) {
  // Material quality is fixed at mount; a runtime downgrade only touches cheap settings (pixel ratio, shadow).
  const [materialQuality] = useState(() => useSceneStore.getState().quality);
  const loaded = useSceneStore((s) => s.loaded);
  const [degraded, setDegraded] = useState(false);
  const lostCleanup = useRef<(() => void) | null>(null);

  useEffect(() => () => lostCleanup.current?.(), []);

  useEffect(() => {
    return () => {
      sharedAssets = null;
      disposeAssets();
    };
  }, []);

  const low = materialQuality === "low" || degraded;
  const dprMax = degraded ? 1 : materialQuality === "low" ? 1.5 : 2;

  return (
    <>
      <ProgressBridge />
      <Canvas
        dpr={[1, dprMax]}
        frameloop={frameloop}
        shadows={false}
        camera={{ fov: 30, near: 0.1, far: 120, position: [0, 0, 17] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.15;
          lostCleanup.current?.();
          const el = gl.domElement;
          const onLost = (e: Event) => {
            e.preventDefault();
            useSceneStore.getState().fallBackToPoster();
          };
          el.addEventListener("webglcontextlost", onLost);
          lostCleanup.current = () => el.removeEventListener("webglcontextlost", onLost);
        }}
        style={{ pointerEvents: "none" }}
        aria-hidden="true"
      >
        {/* One way: a decline lowers quality for good. Monitoring starts once the first frames are in. */}
        {loaded ? <PerformanceMonitor flipflops={2} onDecline={() => setDegraded(true)} onFallback={() => setDegraded(true)} /> : null}
        <Suspense fallback={null}>
          <Lights />
          <Rig materialQuality={materialQuality} softShadows={low} numeral={numeral} />
        </Suspense>
      </Canvas>
    </>
  );
}
