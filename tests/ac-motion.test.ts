import { describe, expect, it } from "vitest";
import { PART_IDS, explodeOffset, milestoneIndex } from "@/lib/rig";

const N = 2000;
const grid = Array.from({ length: N + 1 }, (_, i) => i / N);

describe("AC-2: anatomy progress drives the explosion continuously", () => {
  for (const part of PART_IDS) {
    it(`AC-2 no jump for part ${part} (step of 1/${N} moves it less than 0.05 units)`, () => {
      let prev = explodeOffset(part, 0);
      for (const t of grid.slice(1)) {
        const cur = explodeOffset(part, t);
        expect(Math.abs(cur - prev)).toBeLessThan(0.05);
        prev = cur;
      }
    });
    it(`AC-2 part ${part} starts and ends assembled, and moves in between`, () => {
      expect(explodeOffset(part, 0)).toBeCloseTo(0, 6);
      expect(explodeOffset(part, 1)).toBeCloseTo(0, 6);
      expect(Math.max(...grid.map((t) => Math.abs(explodeOffset(part, t))))).toBeGreaterThan(0.5);
    });
  }
});

describe("AC-4: scrub is bidirectional (pure function of progress)", () => {
  it("AC-4 same progress gives same offsets after going forward then back", () => {
    for (const part of PART_IDS) {
      const forward = grid.map((t) => explodeOffset(part, t));
      const back = [...grid].reverse().map((t) => explodeOffset(part, t)).reverse();
      expect(back).toEqual(forward);
    }
  });
});

describe("AC-3: milestone index follows the 4 thresholds", () => {
  it("AC-3 maps progress to milestones 0..3 at 0, 0.25, 0.5, 0.75", () => {
    expect(milestoneIndex(0)).toBe(0);
    expect(milestoneIndex(0.24)).toBe(0);
    expect(milestoneIndex(0.25)).toBe(1);
    expect(milestoneIndex(0.49)).toBe(1);
    expect(milestoneIndex(0.5)).toBe(2);
    expect(milestoneIndex(0.74)).toBe(2);
    expect(milestoneIndex(0.75)).toBe(3);
    expect(milestoneIndex(1)).toBe(3);
  });
  it("AC-3 / AC-4 index never goes outside 0..3 and is monotone in progress", () => {
    let prev = 0;
    for (const t of grid) {
      const i = milestoneIndex(t);
      expect(i).toBeGreaterThanOrEqual(prev);
      expect(i).toBeLessThanOrEqual(3);
      prev = i;
    }
  });
  it("EC-2 out of range progress does not produce NaN offsets", () => {
    for (const part of PART_IDS) {
      for (const t of [-1, 2, 100]) expect(Number.isFinite(explodeOffset(part, t))).toBe(true);
    }
  });
});
