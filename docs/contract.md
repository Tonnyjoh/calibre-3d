# Interface contract: landing-3d-atelier

No API. This file is the source of truth between the scene (3D) and the page (DOM). Developers never edit it; if it is insufficient they stop and report.

## Types (src/shared/contract.ts)

```ts
export type SectionId = "hero" | "precision" | "anatomy" | "material" | "workshop" | "contact";

export type PartId = "frame" | "anvil" | "spindle" | "sleeve" | "thimble" | "ratchet";

export type Quality = "high" | "low";

export interface SceneState {
  progress: number;        // global scroll, clamped to [0, 1]
  section: SectionId;      // section currently dominant
  anatomyProgress: number; // 0..1 inside the pinned anatomy section
  quality: Quality;        // "low" on mobile or slow GPU
  reducedMotion: boolean;  // from prefers-reduced-motion
  webgl: boolean;          // false -> poster fallback
}

export interface Milestone {
  id: "m1" | "m2" | "m3" | "m4";
  at: number;              // anatomyProgress threshold, ascending: 0.0, 0.25, 0.5, 0.75
  part: PartId;
  title: string;
  function: string;
  tolerance: string;       // e.g. "0,001 mm"
}
```

## Rules
- The page owns scroll (Lenis + GSAP ScrollTrigger) and publishes SceneState through a single store (`useSceneStore`). The scene only reads it.
- The scene never touches the DOM outside its canvas; the page never touches Three.js objects.
- 4 milestones exactly, in the order above, one per anatomy text panel (AC-3).
- Part ids are the only names used to address model pieces.
- Text is French, with no em dash, no en dash and no emoji (AC-13).
- Fallback: when `webgl` is false, the page renders `/public/poster.webp` and every section stays readable (AC-6, EC-5).

## Amendment 1: page-owned extras (approved by the user)

The single `useSceneStore` also carries these fields next to `SceneState`. The scene reads all of them.

```ts
export interface SceneExtras {
  flow: number;                 // continuous section index 0 (hero) to 5 (contact), fractional while scrolling
  locals: readonly number[];    // per-section progress 0..1, length 6, indexed like SectionId order
  loadProgress: number;         // real loader progress 0..1
  loaded: boolean;              // first frame rendered, or poster path chosen
}
```

Write exceptions to the "scene only reads" rule: the scene may write `loadProgress` and `loaded` (loader bridge), and `webgl: false` on WebGL context loss (EC-1). It writes nothing else.
