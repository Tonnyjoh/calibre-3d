import { MILESTONES } from "@/shared/milestones";
import type { PartId } from "@/shared/contract";
import { clamp, lerp, power2InOut, smoothstep } from "./math";

export const PART_IDS: readonly PartId[] = ["frame", "anvil", "spindle", "sleeve", "thimble", "ratchet"];

/** Extent of each part along the main axis, assembled, in model units. */
export const PART_EXTENT: Record<PartId, [number, number]> = {
  anvil: [-2.1, -0.35],
  frame: [-1.95, 1.95],
  spindle: [0.15, 3.4],
  sleeve: [1.95, 4.35],
  thimble: [3.0, 4.9],
  ratchet: [4.9, 5.6],
};

/** Full explode offset along the axis. Compact so all six parts fit one viewport. */
export const EXPLODE_OFFSET: Record<PartId, number> = {
  anvil: -2.5,
  frame: -0.7,
  spindle: 1.6,
  sleeve: 3.3,
  thimble: 5.1,
  ratchet: 6.0,
};

const EXPLODE_WINDOW: Record<PartId, [number, number]> = {
  frame: [0.0, 0.25],
  anvil: [0.03, 0.28],
  spindle: [0.06, 0.31],
  sleeve: [0.09, 0.34],
  thimble: [0.12, 0.37],
  ratchet: [0.15, 0.4],
};

export const REASSEMBLE_START = 0.85;

/** Offset of one part along the axis for a given anatomy progress. No jumps, no overshoot. */
export const explodeOffset = (part: PartId, anatomyProgress: number): number => {
  const [a, b] = EXPLODE_WINDOW[part];
  const out = power2InOut((anatomyProgress - a) / (b - a));
  const back = 1 - power2InOut((anatomyProgress - REASSEMBLE_START) / (1 - REASSEMBLE_START));
  return EXPLODE_OFFSET[part] * out * back;
};

/** Index of the active milestone: the last one whose threshold has been reached. */
export const milestoneIndex = (anatomyProgress: number): number => {
  let idx = 0;
  MILESTONES.forEach((m, i) => {
    if (anatomyProgress >= m.at) idx = i;
  });
  return idx;
};

/** Anatomy progress at which the panel for a milestone is fully shown, used by keyboard jumps. */
export const milestoneTarget = (index: number): number => {
  const m = MILESTONES[Math.min(Math.max(index, 0), MILESTONES.length - 1)];
  return Math.min(m.at + 0.02, 0.99);
};

/** Vertical extent of each part around the axis, assembled, in model units. */
const PART_Y: Record<PartId, [number, number]> = {
  anvil: [-0.16, 0.16],
  frame: [-1.84, 0.55],
  spindle: [-0.14, 0.14],
  sleeve: [-0.3, 0.3],
  thimble: [-0.44, 0.44],
  ratchet: [-0.3, 0.3],
};

/**
 * Narrow screens fold the explode into two rows: sleeve, thimble and ratchet slide back and up onto a
 * second row above the first, so the object fills the window width instead of being a thin strip.
 * Offsets stay proportional to the explode amount, so nothing jumps and the model starts and ends whole.
 */
const FOLDED: readonly PartId[] = ["sleeve", "thimble", "ratchet"];
export const FOLD_ROW_X = -8.2;
export const FOLD_ROW_Y = 2.7;

export interface Offset {
  x: number;
  y: number;
}

/** Offset of one part from its assembled position. `narrow` folds the explode onto two rows. */
export const partOffset = (id: PartId, anatomyProgress: number, narrow: boolean, out: Offset = { x: 0, y: 0 }): Offset => {
  const x = explodeOffset(id, anatomyProgress);
  if (narrow && FOLDED.includes(id)) {
    const e = x / EXPLODE_OFFSET[id];
    out.x = x + FOLD_ROW_X * e;
    out.y = FOLD_ROW_Y * e;
  } else {
    out.x = x;
    out.y = 0;
  }
  return out;
};

export interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

const OFFSET_SCRATCH: Offset = { x: 0, y: 0 };

/** Bounds of the whole model for a given anatomy progress, in model units. */
export const modelBounds = (anatomyProgress: number, narrow = false): Bounds => {
  const b = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  for (const id of PART_IDS) {
    const o = partOffset(id, anatomyProgress, narrow, OFFSET_SCRATCH);
    b.minX = Math.min(b.minX, PART_EXTENT[id][0] + o.x);
    b.maxX = Math.max(b.maxX, PART_EXTENT[id][1] + o.x);
    b.minY = Math.min(b.minY, PART_Y[id][0] + o.y);
    b.maxY = Math.max(b.maxY, PART_Y[id][1] + o.y);
  }
  return b;
};

/** Extents along the axis only (desktop layout). */
export const modelExtents = (anatomyProgress: number): { min: number; max: number } => {
  const b = modelBounds(anatomyProgress, false);
  return { min: b.minX, max: b.maxX };
};

export interface Pose {
  dist: number;
  yaw: number;
  elev: number;
  azimuth: number;
  /** Camera roll about the view axis, radians. Positive lifts the right side of the picture. */
  roll: number;
  lookX: number;
  lookY: number;
  sx: number; // screen shift, fraction of width, positive moves object right
  sy: number; // screen shift, fraction of height, positive moves object up
  scale: number;
}

export interface Inputs {
  flow: number;
  locals: readonly number[];
  anatomyProgress: number;
  /** Canvas width over height. */
  aspect: number;
  /** True under the narrow breakpoint: the canvas is a window above the text. */
  narrow: boolean;
  reducedMotion: boolean;
}

/** Breakpoint under which the canvas is a window above the text. Matches the CSS media query. */
export const NARROW_MAX_WIDTH = 820;

const DEG = Math.PI / 180;

/** Three quarter view: the axis is 34 degrees from the camera plane, the camera looks slightly down. */
const HERO_YAW = 0.6;
const HERO_ELEV = 0.3;
/** A slight roll lifts the barrel to the right, so the object is taller and reads as a diagonal. */
const HERO_ROLL = 0.26;

/** Model units: group is centred on x = 1.8 and y = -0.67 relative to the axis. */
export const CX = 1.8;
export const CY = -0.67;

/** Usable horizontal band for the anatomy object, as fractions of the viewport width. */
const ANATOMY_LEFT = 0.125;
const ANATOMY_LEFT_REDUCED = 0.4;
const ANATOMY_RIGHT = 0.95;
const FIT_MARGIN = 0.92;
/** Narrow window: share of the width and of the height the folded model may fill. */
const NARROW_FIT = 0.9;
const NARROW_FIT_Y = 0.78;
const TAN_HALF_FOV_X2 = 2 * Math.tan((15 * Math.PI) / 180);

const make = (): Pose => ({ dist: 0, yaw: 0, elev: 0, azimuth: 0, roll: 0, lookX: 0, lookY: 0, sx: 0, sy: 0, scale: 1 });
const SCRATCH_A = make();
const SCRATCH_B = make();

const set = (o: Pose, v: Partial<Pose>): Pose => {
  o.dist = v.dist ?? 0;
  o.yaw = v.yaw ?? 0;
  o.elev = v.elev ?? 0;
  o.azimuth = v.azimuth ?? 0;
  o.roll = v.roll ?? 0;
  o.lookX = v.lookX ?? 0;
  o.lookY = v.lookY ?? 0;
  o.sx = v.sx ?? 0;
  o.sy = v.sy ?? 0;
  o.scale = v.scale ?? 1;
  return o;
};

const station = (out: Pose, i: number, input: Inputs): Pose => {
  const { aspect, locals, anatomyProgress: p, reducedMotion, narrow } = input;
  switch (i) {
    case 0:
    case 5:
      return set(out, {
        dist: narrow ? 18 : 14.5,
        yaw: HERO_YAW,
        elev: HERO_ELEV,
        roll: narrow ? 0 : HERO_ROLL,
        sx: narrow ? 0 : i === 0 ? 0.245 : 0.27,
      });
    case 1:
      return set(out, {
        dist: narrow ? 10 : 8.2,
        elev: 0.04,
        lookX: -0.1 - CX,
        lookY: -CY,
        sx: narrow ? 0 : 0.14,
      });
    case 2: {
      const b = modelBounds(p, narrow);
      const spanX = b.maxX - b.minX;
      const left = narrow ? 0 : reducedMotion ? ANATOMY_LEFT_REDUCED : ANATOMY_LEFT;
      const right = narrow ? 1 : ANATOMY_RIGHT;
      const frac = (right - left) * (narrow ? NARROW_FIT : FIT_MARGIN);
      let dist = Math.max(9, spanX / (frac * TAN_HALF_FOV_X2 * aspect));
      if (narrow) dist = Math.max(dist, (b.maxY - b.minY) / (NARROW_FIT_Y * TAN_HALF_FOV_X2));
      const back = smoothstep(REASSEMBLE_START, 1, p);
      return set(out, {
        dist,
        elev: 0.15,
        azimuth: (narrow ? 6 : 14) * DEG * smoothstep(0, REASSEMBLE_START, p) * (1 - back),
        lookX: (b.minX + b.maxX) / 2 - CX,
        lookY: narrow ? (b.minY + b.maxY) / 2 - CY : -CY,
        sx: narrow ? 0 : (left + right) / 2 - 0.5,
        sy: narrow ? 0 : 0.1,
      });
    }
    case 3: {
      const m = locals[3] ?? 0;
      return set(out, {
        dist: 10,
        elev: 0.08,
        azimuth: 20 * DEG * smoothstep(0, 1, m),
        lookX: lerp(3.9 - CX, 2.6 - CX, smoothstep(0.35, 0.65, m)),
        lookY: -CY,
        sx: narrow ? 0 : -0.3,
      });
    }
    default:
      return set(out, {
        dist: narrow ? 18 : 17,
        yaw: HERO_YAW,
        elev: HERO_ELEV,
        roll: narrow ? 0 : HERO_ROLL,
        sx: narrow ? 0 : 0.3,
        sy: narrow ? 0 : -0.26,
        scale: narrow ? 0.7 : 0.55,
      });
  }
};

const mixInto = (out: Pose, a: Pose, b: Pose, t: number): Pose => {
  out.dist = lerp(a.dist, b.dist, t);
  out.yaw = lerp(a.yaw, b.yaw, t);
  out.elev = lerp(a.elev, b.elev, t);
  out.azimuth = lerp(a.azimuth, b.azimuth, t);
  out.roll = lerp(a.roll, b.roll, t);
  out.lookX = lerp(a.lookX, b.lookX, t);
  out.lookY = lerp(a.lookY, b.lookY, t);
  out.sx = lerp(a.sx, b.sx, t);
  out.sy = lerp(a.sy, b.sy, t);
  out.scale = lerp(a.scale, b.scale, t);
  return out;
};

/**
 * Camera and object pose as a pure function of the page state. Continuous, bidirectional.
 * Pass `out` to reuse an object across frames; only the two stations in play are computed.
 */
export const computePose = (input: Inputs, out: Pose = make()): Pose => {
  const f = clamp(input.flow, 0, 5);
  const i = Math.min(Math.floor(f), 4);
  const frac = f - i;
  // Leaving the material macro, the object shrinks quickly so it never sits under the next heading.
  // Leaving precision, hold the pose until the next section is well in, so its title never crosses the object.
  const t = i === 3 ? smoothstep(0, 0.4, frac) : i === 1 ? smoothstep(0.4, 1, frac) : power2InOut(frac);
  station(SCRATCH_A, i, input);
  station(SCRATCH_B, i + 1, input);
  return mixInto(out, SCRATCH_A, SCRATCH_B, t);
};

/** Gauge closing: spindle offset 0.55 when open, 0 when closed on the gauge block. */
export const GAUGE_OPEN = 0.55;
export const gaugeClosing = (precisionLocal: number): number => smoothstep(0.45, 0.62, precisionLocal);
export const gaugeVisible = (flow: number): number => smoothstep(0.6, 0.95, flow) * (1 - smoothstep(1.4, 1.9, flow));

/** Readout in thousandths of a millimetre, 0 to 5000. */
export const readoutMicrons = (precisionLocal: number): number => Math.round(gaugeClosing(precisionLocal) * 5000);

/** Weight of the anatomy emphasis (non active parts dim) from the flow. */
export const anatomyEmphasis = (flow: number): number => smoothstep(1.6, 2.0, flow) * (1 - smoothstep(2.0, 2.4, flow));
