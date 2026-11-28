export const clamp = (v: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/** GSAP power2.inOut. */
export const power2InOut = (t: number): number => {
  const x = clamp(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};

/**
 * Continuous section index from the viewport tops of sections 1..n-1.
 * Section k enters as its top travels from the viewport bottom to `ref` (the viewport top by default,
 * the top of the text band on narrow screens).
 */
export const computeFlow = (tops: readonly number[], vh: number, ref = 0): number => {
  const span = vh - ref;
  if (vh <= 0 || span <= 0) return 0;
  let flow = 0;
  for (const top of tops) flow += clamp((vh - top) / span);
  return flow;
};

/** Progress of a section across the viewport: 0 as it enters, 1 once it has left. */
export const computeLocal = (top: number, height: number, vh: number): number => {
  const span = vh + height;
  return span <= 0 ? 0 : clamp((vh - top) / span);
};
