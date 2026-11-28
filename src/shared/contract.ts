export type SectionId = "hero" | "precision" | "anatomy" | "material" | "workshop" | "contact";

export type PartId = "frame" | "anvil" | "spindle" | "sleeve" | "thimble" | "ratchet";

export type Quality = "high" | "low";

export interface SceneState {
  progress: number; // global scroll, clamped to [0, 1]
  section: SectionId; // section currently dominant
  anatomyProgress: number; // 0..1 inside the pinned anatomy section
  quality: Quality; // "low" on mobile or slow GPU
  reducedMotion: boolean; // from prefers-reduced-motion
  webgl: boolean; // false -> poster fallback
}

export interface Milestone {
  id: "m1" | "m2" | "m3" | "m4";
  at: number; // anatomyProgress threshold, ascending: 0.0, 0.25, 0.5, 0.75
  part: PartId;
  title: string;
  function: string;
  tolerance: string; // e.g. "0,001 mm"
}
