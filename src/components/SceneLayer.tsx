"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useMemo, useState, type ReactNode } from "react";
import { useSceneStore } from "@/shared/store";

const Scene = dynamic(() => import("@/scene/Scene"), { ssr: false });

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function detectQuality(): "high" | "low" {
  const narrow = window.matchMedia("(max-width: 820px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency ?? 8;
  return narrow || coarse || cores <= 4 ? "low" : "high";
}

const LOAD_TIMEOUT_MS = 20000;

/** Any render error in the scene (chunk failure, Canvas creation) falls back to the poster. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    useSceneStore.getState().fallBackToPoster();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Fixed layer behind the page. The poster is part of the server HTML (no JS, no WebGL,
 * context loss). The canvas is mounted client side only when WebGL works.
 */
export function SceneLayer() {
  const webgl = useSceneStore((s) => s.webgl);
  const loaded = useSceneStore((s) => s.loaded);
  const reduced = useSceneStore((s) => s.reducedMotion);
  const [visible, setVisible] = useState(true);

  // The scene reads no DOM: the numeral font is resolved here and handed down.
  const numeral = useMemo(() => {
    const family = typeof document === "undefined" ? "sans-serif" : getComputedStyle(document.body).fontFamily || "sans-serif";
    const fontsReady =
      typeof document === "undefined" || !document.fonts ? Promise.resolve() : document.fonts.load(`700 20px ${family}`);
    return { family, fontsReady };
  }, []);

  useEffect(() => {
    const ok = hasWebGL();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const s = useSceneStore.getState();
    s.setEnv({ webgl: ok, quality: detectQuality(), reducedMotion: mq.matches });
    if (!ok) s.fallBackToPoster();
    const onChange = () => useSceneStore.getState().setEnv({ reducedMotion: mq.matches });
    mq.addEventListener("change", onChange);
    // Safety net: if the scene has not rendered in time, show the poster instead of the loader.
    // The clock only runs while the tab is visible, since a hidden tab renders no frames.
    let timer: number | undefined;
    const arm = () => {
      setVisible(document.visibilityState === "visible");
      window.clearTimeout(timer);
      if (document.visibilityState === "visible" && !useSceneStore.getState().loaded) {
        timer = window.setTimeout(() => {
          if (!useSceneStore.getState().loaded) useSceneStore.getState().fallBackToPoster();
        }, LOAD_TIMEOUT_MS);
      }
    };
    arm();
    document.addEventListener("visibilitychange", arm);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", arm);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.webgl = webgl ? "true" : "false";
    root.dataset.scene = webgl && loaded ? "on" : "off";
    root.dataset.motion = reduced ? "reduced" : "full";
  }, [webgl, loaded, reduced]);

  return (
    <div className="scene-layer" aria-hidden={webgl && loaded ? true : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="poster"
        src="/poster.webp"
        width={1440}
        height={900}
        alt="Micromètre en laiton et acier, vue trois quarts sur fond papier"
        decoding="async"
        fetchPriority="high"
      />
      {webgl ? (
        <div className="canvas-host">
          <SceneBoundary>
            <Scene frameloop={!loaded || visible ? "always" : "demand"} numeral={numeral} />
          </SceneBoundary>
        </div>
      ) : null}
    </div>
  );
}
