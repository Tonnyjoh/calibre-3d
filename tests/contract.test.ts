import { describe, expect, it, beforeEach } from "vitest";
import { MILESTONES, SECTION_IDS } from "@/shared/milestones";
import { PART_IDS } from "@/lib/rig";
import { useSceneStore } from "@/shared/store";
import type { Milestone, PartId, SceneState, SectionId } from "@/shared/contract";

const CONTRACT_PARTS: PartId[] = ["frame", "anvil", "spindle", "sleeve", "thimble", "ratchet"];
const CONTRACT_SECTIONS: SectionId[] = ["hero", "precision", "anatomy", "material", "workshop", "contact"];

describe("contract: milestones (AC-3)", () => {
  it("AC-3: has exactly 4 milestones m1..m4 in order", () => {
    expect(MILESTONES.map((m) => m.id)).toEqual(["m1", "m2", "m3", "m4"]);
  });
  it("AC-3: thresholds are exactly 0.0, 0.25, 0.5, 0.75 and ascending", () => {
    expect(MILESTONES.map((m) => m.at)).toEqual([0, 0.25, 0.5, 0.75]);
  });
  it("AC-3: each milestone names a valid part, with title, function and tolerance", () => {
    MILESTONES.forEach((m: Milestone) => {
      expect(CONTRACT_PARTS).toContain(m.part);
      expect(m.title.trim().length).toBeGreaterThan(0);
      expect(m.function.trim().length).toBeGreaterThan(0);
      expect(m.tolerance.trim()).toMatch(/\d/);
    });
  });
  it("AC-3: panels are distinct (titles, functions, tolerances-or-parts unique)", () => {
    expect(new Set(MILESTONES.map((m) => m.title)).size).toBe(4);
    expect(new Set(MILESTONES.map((m) => m.function)).size).toBe(4);
    expect(new Set(MILESTONES.map((m) => m.part)).size).toBe(4);
  });
});

describe("contract: ids", () => {
  it("has the 6 part ids of the contract", () => {
    expect([...PART_IDS].sort()).toEqual([...CONTRACT_PARTS].sort());
    expect(new Set(PART_IDS).size).toBe(6);
  });
  it("has the 6 section ids in contract order", () => {
    expect([...SECTION_IDS]).toEqual(CONTRACT_SECTIONS);
  });
});

describe("contract: store shape and Amendment 1", () => {
  beforeEach(() => {
    useSceneStore.getState().setScroll({ progress: 0, anatomyProgress: 0, section: "hero", flow: 0, locals: [0, 0, 0, 0, 0, 0] });
  });
  it("carries every SceneState field with the right type", () => {
    const s = useSceneStore.getState();
    const state: SceneState = s;
    expect(typeof state.progress).toBe("number");
    expect(CONTRACT_SECTIONS).toContain(state.section);
    expect(typeof state.anatomyProgress).toBe("number");
    expect(["high", "low"]).toContain(state.quality);
    expect(typeof state.reducedMotion).toBe("boolean");
    expect(typeof state.webgl).toBe("boolean");
  });
  it("carries the SceneExtras fields (Amendment 1)", () => {
    const s = useSceneStore.getState();
    expect(typeof s.flow).toBe("number");
    expect(Array.isArray(s.locals)).toBe(true);
    expect(s.locals).toHaveLength(6);
    s.locals.forEach((v) => expect(v).toBeGreaterThanOrEqual(0));
    s.locals.forEach((v) => expect(v).toBeLessThanOrEqual(1));
    expect(typeof s.loadProgress).toBe("number");
    expect(typeof s.loaded).toBe("boolean");
  });
  it("EC-2: progress and anatomyProgress are clamped to [0,1]", () => {
    const { setScroll } = useSceneStore.getState();
    for (const v of [-5, -0.0001, 1.0001, 7, Infinity, -Infinity, NaN]) {
      setScroll({ progress: v, anatomyProgress: v });
      const s = useSceneStore.getState();
      expect(s.progress).toBeGreaterThanOrEqual(0);
      expect(s.progress).toBeLessThanOrEqual(1);
      expect(s.anatomyProgress).toBeGreaterThanOrEqual(0);
      expect(s.anatomyProgress).toBeLessThanOrEqual(1);
    }
    setScroll({ progress: 0.42, anatomyProgress: 0.7 });
    expect(useSceneStore.getState().progress).toBe(0.42);
    expect(useSceneStore.getState().anatomyProgress).toBe(0.7);
  });
  it("Amendment 1: loadProgress is clamped to [0,1] (loader bridge)", () => {
    const { setLoad } = useSceneStore.getState();
    setLoad({ loadProgress: 3 });
    expect(useSceneStore.getState().loadProgress).toBe(1);
    setLoad({ loadProgress: -1 });
    expect(useSceneStore.getState().loadProgress).toBe(0);
    setLoad({ loaded: true });
    expect(useSceneStore.getState().loaded).toBe(true);
    setLoad({ loaded: false, loadProgress: 0 });
  });
  it("EC-1: webgl can be set to false (context loss path)", () => {
    useSceneStore.getState().setEnv({ webgl: false });
    expect(useSceneStore.getState().webgl).toBe(false);
    useSceneStore.getState().setEnv({ webgl: true });
  });
});
