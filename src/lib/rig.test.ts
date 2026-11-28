import { describe, expect, it } from "vitest";
import { MILESTONES } from "@/shared/milestones";
import {
  EXPLODE_OFFSET,
  computePose,
  explodeOffset,
  modelBounds,
  modelExtents,
  partOffset,
  gaugeClosing,
  milestoneIndex,
  readoutMicrons,
} from "./rig";
import { clamp, computeFlow, computeLocal, power2InOut } from "./math";

describe("milestones", () => {
  it("has four ascending thresholds and distinct parts", () => {
    expect(MILESTONES.map((m) => m.at)).toEqual([0, 0.25, 0.5, 0.75]);
    expect(new Set(MILESTONES.map((m) => m.part)).size).toBe(4);
  });
  it("picks the active milestone from the progress", () => {
    expect(milestoneIndex(0)).toBe(0);
    expect(milestoneIndex(0.24)).toBe(0);
    expect(milestoneIndex(0.25)).toBe(1);
    expect(milestoneIndex(0.99)).toBe(3);
  });
});

describe("explode", () => {
  it("is whole at both ends and apart in the middle", () => {
    expect(explodeOffset("thimble", 0)).toBe(0);
    expect(explodeOffset("thimble", 1)).toBeCloseTo(0, 10);
    expect(explodeOffset("thimble", 0.6)).toBeCloseTo(EXPLODE_OFFSET.thimble, 6);
  });
  it("never overshoots and has no jump between neighbouring samples", () => {
    for (const part of Object.keys(EXPLODE_OFFSET) as (keyof typeof EXPLODE_OFFSET)[]) {
      let prev = explodeOffset(part, 0);
      for (let i = 1; i <= 1000; i++) {
        const v = explodeOffset(part, i / 1000);
        expect(Math.abs(v - prev)).toBeLessThan(0.2);
        expect(Math.abs(v)).toBeLessThanOrEqual(Math.abs(EXPLODE_OFFSET[part]) + 1e-9);
        prev = v;
      }
    }
  });
  it("keeps the whole model within a bounded span and moves its centre continuously", () => {
    let prev = modelExtents(0);
    for (let i = 1; i <= 1000; i++) {
      const e = modelExtents(i / 1000);
      expect(e.max - e.min).toBeLessThan(17);
      expect(Math.abs((e.min + e.max) / 2 - (prev.min + prev.max) / 2)).toBeLessThan(0.2);
      prev = e;
    }
  });
});

describe("flow and locals", () => {
  it("accumulates entering sections", () => {
    expect(computeFlow([1000, 2000, 3000, 4000, 5000], 800)).toBe(0);
    expect(computeFlow([400, 2000, 3000, 4000, 5000], 800)).toBeCloseTo(0.5);
    expect(computeFlow([0, -200, 3000, 4000, 5000], 800)).toBeCloseTo(2);
  });
  it("clamps local progress", () => {
    expect(computeLocal(5000, 800, 800)).toBe(0);
    expect(computeLocal(-5000, 800, 800)).toBe(1);
    expect(clamp(NaN)).toBe(0);
  });
  it("eases symmetric", () => {
    expect(power2InOut(0.5)).toBeCloseTo(0.5);
  });
});

describe("pose and gauge", () => {
  const base = { locals: [0, 0, 0, 0, 0, 0], anatomyProgress: 0, aspect: 1.6, narrow: false, reducedMotion: false };
  it("is a continuous function of flow", () => {
    let prev = computePose({ ...base, flow: 0 });
    for (let i = 1; i <= 500; i++) {
      const p = computePose({ ...base, flow: (i / 500) * 5 });
      expect(Math.abs(p.dist - prev.dist)).toBeLessThan(0.8);
      expect(Math.abs(p.yaw - prev.yaw)).toBeLessThan(0.1);
      prev = { ...p };
    }
  });
  it("fits every part inside the usable window at any anatomy progress", () => {
    const tan2 = 2 * Math.tan((15 * Math.PI) / 180);
    for (const [aspect, narrow] of [
      [1.6, false],
      [0.95, true],
    ] as const) {
      for (let i = 0; i <= 100; i++) {
        const ap = i / 100;
        const pose = computePose({ ...base, flow: 2, anatomyProgress: ap, aspect, narrow });
        const b = modelBounds(ap, narrow);
        const visibleWidth = tan2 * pose.dist * aspect;
        const visibleHeight = tan2 * pose.dist;
        expect((b.maxX - b.minX) / visibleWidth).toBeLessThan(narrow ? 0.95 : 0.88);
        if (narrow) expect((b.maxY - b.minY) / visibleHeight).toBeLessThan(0.85);
      }
    }
  });
  it("folds the narrow explode onto two rows, whole at both ends", () => {
    const whole = modelBounds(0, true);
    expect(modelBounds(1, true)).toEqual(whole);
    const apart = modelBounds(0.6, true);
    expect(apart.maxY - apart.minY).toBeGreaterThan(whole.maxY - whole.minY + 1.5);
    expect(apart.maxX - apart.minX).toBeLessThan(modelBounds(0.6, false).maxX - modelBounds(0.6, false).minX - 4);
    let prev = partOffset("thimble", 0, true);
    let px = prev.x;
    let py = prev.y;
    for (let i = 1; i <= 1000; i++) {
      const o = partOffset("thimble", i / 1000, true);
      expect(Math.hypot(o.x - px, o.y - py)).toBeLessThan(0.2);
      px = o.x;
      py = o.y;
      prev = o;
    }
  });
  it("bounds flow", () => {
    expect(computePose({ ...base, flow: 99 })).toEqual(computePose({ ...base, flow: 5 }));
  });
  it("centres the object in the narrow window with no screen shift", () => {
    for (const flow of [0, 1, 2, 3, 4, 5]) {
      const p = computePose({ ...base, aspect: 0.95, narrow: true, flow });
      expect(p.sx).toBe(0);
      expect(p.sy).toBe(0);
    }
  });
  it("closes the gauge and counts to 5,000 mm", () => {
    expect(gaugeClosing(0.4)).toBe(0);
    expect(gaugeClosing(0.62)).toBe(1);
    expect(gaugeClosing(0.7)).toBe(1);
    expect(readoutMicrons(0)).toBe(0);
    expect(readoutMicrons(1)).toBe(5000);
  });
});
