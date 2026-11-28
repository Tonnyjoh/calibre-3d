import type Lenis from "lenis";

let lenis: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  lenis = l;
};

/** Top of the reading band: under the canvas window on narrow screens, the viewport top otherwise. */
export const bandTop = (): number =>
  window.innerWidth <= 820 ? (document.querySelector(".scene-layer")?.getBoundingClientRect().bottom ?? 0) : 0;

export const scrollToY = (y: number, onComplete?: () => void) => {
  if (lenis) lenis.scrollTo(y, { duration: 1.1, onComplete });
  else {
    window.scrollTo({ top: y, behavior: "auto" });
    onComplete?.();
  }
};

export const scrollToId = (id: string, onComplete?: () => void) => {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.1, onComplete, offset: -bandTop() });
  else {
    el.scrollIntoView({ behavior: "auto", block: "start" }); // scroll-padding-top keeps it below the window
    onComplete?.();
  }
};

/** Scrolls so that the pinned anatomy sits at the given progress (0..1). */
export const scrollToAnatomy = (p: number, onComplete?: () => void) => {
  const el = document.getElementById("anatomie");
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const travel = Math.max(el.offsetHeight - window.innerHeight, 1);
  scrollToY(top + travel * p, onComplete);
};
