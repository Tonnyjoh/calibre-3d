import * as THREE from "three";
// Imported first so drei's progress store hooks the loading manager before any item starts.
import "@react-three/drei";

export interface SceneAssets {
  brassNormal: THREE.CanvasTexture;
  knurlNormal: THREE.CanvasTexture;
  sleeveMap: THREE.CanvasTexture;
  thimbleMap: THREE.CanvasTexture;
  blob: THREE.CanvasTexture;
}

export const STEP_COUNT = 5;
export const FIRST_FRAME_ITEM = "premier-rendu";

const manager = THREE.DefaultLoadingManager;

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("canvas 2d unavailable");
  return [c, ctx];
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Height field (0..1 per pixel, Float32) to a tangent-space normal map. */
function heightToNormal(h: Float32Array, w: number, hh: number, strength: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, hh);
  const img = ctx.createImageData(w, hh);
  const at = (x: number, y: number) => h[((y + hh) % hh) * w + ((x + w) % w)];
  for (let y = 0; y < hh; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * w + x) * 4;
      img.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
      img.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function brushedNormal(): HTMLCanvasElement {
  const w = 512;
  const h = 512;
  const rand = rng(7);
  const field = new Float32Array(w * h);
  // Streaks run along v (the length of the part): the value depends on u.
  const col = new Float32Array(w);
  const layer = (period: number, amp: number) => {
    const n = Math.ceil(w / period) + 1;
    const pts = Array.from({ length: n }, () => rand());
    for (let x = 0; x < w; x++) {
      const k = x / period;
      const i0 = Math.floor(k);
      const f = k - i0;
      const s = f * f * (3 - 2 * f);
      col[x] += amp * (pts[i0] * (1 - s) + pts[(i0 + 1) % n] * s);
    }
  };
  // Fine and uniform: no broad bands, which read as wood grain.
  layer(3, 0.6);
  layer(1.5, 0.4);
  const wander = new Float32Array(h);
  for (let y = 0; y < h; y++) wander[y] = (rand() - 0.5) * 0.2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n = col[(x + Math.round(wander[y] * 4) + w) % w];
      field[y * w + x] = n * 0.9 + rand() * 0.1;
    }
  }
  return heightToNormal(field, w, h, 2.5);
}

function knurlNormal(): HTMLCanvasElement {
  const w = 512;
  const h = 256;
  const field = new Float32Array(w * h);
  const cycles = 64;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = Math.sin((x / w) * Math.PI * 2 * cycles);
      const b = Math.sin((x / w) * Math.PI * 2 * cycles + (y / h) * Math.PI * 2 * 8);
      field[y * w + x] = 0.5 + 0.4 * a + 0.1 * b;
    }
  }
  return heightToNormal(field, w, h, 2.2);
}

/** Sleeve: satin chrome with a reference line and millimetre graduations. u wraps the circumference, v runs along the length. */
function sleeveGraduations(family: string): HTMLCanvasElement {
  const w = 1024;
  const h = 1024;
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = "#d4d6d9";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#16171a";
  ctx.fillStyle = "#16171a";
  const cx = w / 2;
  // v runs along x of the model; sleeve is 2.4 long. 24 millimetre marks, a half millimetre mark between.
  const marks = 48;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, h);
  ctx.stroke();
  ctx.font = `600 34px ${family}`;
  ctx.textAlign = "center";
  for (let i = 0; i <= marks; i++) {
    const y = (i / marks) * h;
    const major = i % 2 === 0;
    const len = major ? 70 : 42;
    ctx.lineWidth = major ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(cx - len, y);
    ctx.lineTo(cx, y);
    ctx.stroke();
    if (i % 10 === 0 && i > 0 && i < marks) {
      ctx.save();
      ctx.translate(cx + 40, y + 12);
      ctx.fillText(String(i / 2), 0, 0);
      ctx.restore();
    }
  }
  return c;
}

/** Thimble bevel: 50 divisions around the circumference, numbered every five. */
function thimbleGraduations(family: string): HTMLCanvasElement {
  const w = 2048;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = "#d1d3d6";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#16171a";
  ctx.fillStyle = "#16171a";
  ctx.textAlign = "center";
  ctx.font = `700 40px ${family}`;
  for (let i = 0; i < 50; i++) {
    const x = (i / 50) * w + w / 100;
    const major = i % 5 === 0;
    ctx.lineWidth = major ? 4 : 3;
    ctx.beginPath();
    ctx.moveTo(x, h * 0.62);
    ctx.lineTo(x, h * (major ? 0.98 : 0.86));
    ctx.stroke();
    if (major) ctx.fillText(String(i), x, h * 0.5);
  }
  return c;
}

function blobTexture(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, "rgba(28,27,24,1)");
  g.addColorStop(0.5, "rgba(28,27,24,0.45)");
  g.addColorStop(1, "rgba(28,27,24,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return c;
}

function toTexture(c: HTMLCanvasElement, srgb: boolean, repeat = false): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  }
  t.needsUpdate = true;
  return t;
}

let pending: Promise<SceneAssets> | null = null;
let built: Partial<SceneAssets> = {};
let generation = 0;
let firstFrameOpen = false;

/**
 * Builds the procedural textures one step at a time. Each step is registered on the
 * three loading manager, so drei's useProgress reports real completed work.
 * The first-frame item is opened once and closed by the scene on its third rendered frame.
 * A generation token makes a build that finishes after disposeAssets() free what it made.
 */
export interface AssetOptions {
  /** CSS font-family used for the graduation numerals (Montserrat, with fallbacks). */
  family: string;
  /** Resolves once the numeral font is loaded, so the textures bake with the right face. */
  fontsReady: Promise<unknown>;
}

export function buildAssets(opts: AssetOptions): Promise<SceneAssets> {
  if (pending) return pending;
  const gen = ++generation;
  const names = ["brosse", "moletage", "manchon", "tambour", "ombre"];
  names.forEach((n) => manager.itemStart(n));
  if (!firstFrameOpen) {
    firstFrameOpen = true;
    manager.itemStart(FIRST_FRAME_ITEM);
  }
  const out: Partial<SceneAssets> = (built = {});
  const step = async (i: number, make: () => void) => {
    await tick();
    if (gen !== generation) {
      for (let j = i; j < names.length; j++) manager.itemEnd(names[j]);
      Object.values(out).forEach((t) => t?.dispose());
      throw new Error("assets disposed");
    }
    make();
    manager.itemEnd(names[i]);
  };
  pending = (async () => {
    await step(0, () => {
      out.brassNormal = toTexture(brushedNormal(), false, true);
      // One texture spans about three model units, so the streaks are a few pixels wide at hero size.
      out.brassNormal.repeat.set(0.3, 0.3);
    });
    await step(1, () => {
      out.knurlNormal = toTexture(knurlNormal(), false, true);
      out.knurlNormal.repeat.set(1, 3);
    });
    await opts.fontsReady.catch(() => undefined);
    await step(2, () => {
      out.sleeveMap = toTexture(sleeveGraduations(opts.family), true, true);
      out.sleeveMap.offset.x = 0.5;
    });
    await step(3, () => (out.thimbleMap = toTexture(thimbleGraduations(opts.family), true, true)));
    await step(4, () => (out.blob = toTexture(blobTexture(), true)));
    return out as SceneAssets;
  })();
  return pending;
}

/** Releases every texture and resets the cache so a later mount rebuilds them. */
export function disposeAssets() {
  generation++;
  Object.values(built).forEach((t) => t?.dispose());
  built = {};
  pending = null;
}

export const finishFirstFrame = () => {
  if (!firstFrameOpen) return;
  firstFrameOpen = false;
  manager.itemEnd(FIRST_FRAME_ITEM);
};
