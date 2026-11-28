import { create } from "zustand";
import { clamp } from "@/lib/math";
import type { SceneState, SectionId } from "./contract";

/**
 * The single store. `SceneState` is the contract. The fields below it are
 * page-owned inputs the scene needs but the contract does not carry yet
 * (continuous flow between sections, per-section progress, loader state).
 */
export interface SceneExtras {
  /** Continuous section index, 0 (hero) to 5 (contact), fractional while a section scrolls in. */
  flow: number;
  /** Per-section progress 0..1: 0 when the section enters the viewport, 1 when it has left. */
  locals: readonly number[];
  /** Real loader progress 0..1. */
  loadProgress: number;
  /** True once the first frame is rendered or the poster path is chosen. */
  loaded: boolean;
}

export interface SceneActions {
  setScroll: (patch: Partial<Pick<SceneState, "progress" | "anatomyProgress" | "section"> & SceneExtras>) => void;
  setEnv: (patch: Partial<Pick<SceneState, "quality" | "reducedMotion" | "webgl">>) => void;
  setLoad: (patch: Partial<Pick<SceneExtras, "loadProgress" | "loaded">>) => void;
  /** Switch to the poster path: no WebGL, scene failure or context loss. Writes only webgl, loaded and loadProgress. */
  fallBackToPoster: () => void;
}

export type SceneStore = SceneState & SceneExtras & SceneActions;

export const useSceneStore = create<SceneStore>((set) => ({
  progress: 0,
  section: "hero" as SectionId,
  anatomyProgress: 0,
  quality: "high",
  reducedMotion: false,
  webgl: true,
  flow: 0,
  locals: [0, 0, 0, 0, 0, 0],
  loadProgress: 0,
  loaded: false,
  setScroll: (patch) =>
    set({
      ...patch,
      ...(patch.progress !== undefined ? { progress: clamp(patch.progress) } : {}),
      ...(patch.anatomyProgress !== undefined ? { anatomyProgress: clamp(patch.anatomyProgress) } : {}),
    }),
  setEnv: (patch) => set(patch),
  fallBackToPoster: () => set({ webgl: false, loaded: true, loadProgress: 1 }),
  setLoad: (patch) =>
    set({
      ...patch,
      ...(patch.loadProgress !== undefined ? { loadProgress: clamp(patch.loadProgress) } : {}),
    }),
}));
