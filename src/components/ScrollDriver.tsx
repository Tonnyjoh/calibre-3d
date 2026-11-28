"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SECTION_IDS } from "@/shared/milestones";
import { useSceneStore } from "@/shared/store";
import { computeFlow, computeLocal, clamp } from "@/lib/math";
import { bandTop, scrollToId, setLenis } from "@/lib/scroller";

const SECTION_DOM_IDS = ["accueil", "precision", "anatomie", "matiere", "atelier", "contact"] as const;
const REDUCED_ANATOMY = [0.2, 0.4, 0.6, 0.8];
const REDUCED_LOCALS: readonly (readonly number[])[] = [
  [0, 0, 0, 0, 0, 0],
  [0, 1, 0, 0, 0, 0],
  [0, 1, 0, 0, 0, 0],
  [0, 1, 0, 0.2, 0, 0],
  [0, 1, 0, 1, 0, 0],
  [0, 1, 0, 1, 0, 0],
];

const sectionEls = () => SECTION_DOM_IDS.map((id) => document.getElementById(id));

/** The page owns scroll: Lenis plus GSAP ScrollTrigger publish SceneState through the store. */
export function ScrollDriver() {
  const reducedMotion = useSceneStore((s) => s.reducedMotion);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || a.dataset.anatomyTarget) return;
      const id = a.getAttribute("href")?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!id || !target) return;
      e.preventDefault();
      history.replaceState(null, "", `#${id}`);
      scrollToId(id, () => {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    // Read synchronously: the store may not have the preference yet on the first run.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      // Static views: one discrete state per section and per anatomy panel.
      const els = sectionEls();
      const set = (i: number) => {
        root.dataset.section = SECTION_IDS[i];
        // Outside anatomy the model stays assembled; only the anatomy panels set an explode view.
        useSceneStore.getState().setScroll({
          flow: i,
          section: SECTION_IDS[i],
          locals: REDUCED_LOCALS[i],
          ...(i === 2 ? {} : { anatomyProgress: 0 }),
        });
      };
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) set(els.indexOf(en.target as HTMLElement));
          });
        },
        { rootMargin: "-50% 0px -50% 0px" },
      );
      els.forEach((el) => el && io.observe(el));
      const panels = Array.from(document.querySelectorAll<HTMLElement>("[data-panel]"));
      const pio = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              const i = panels.indexOf(en.target as HTMLElement);
              useSceneStore.getState().setScroll({ anatomyProgress: REDUCED_ANATOMY[i] ?? 0.2 });
            }
          });
        },
        { rootMargin: "-25% 0px -25% 0px" },
      );
      panels.forEach((p) => pio.observe(p));
      return () => {
        io.disconnect();
        pio.disconnect();
      };
    }

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.1 });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const els = sectionEls();
    const anatomy = document.getElementById("anatomie");

    const update = () => {
      const vh = window.innerHeight;
      const rects = els.map((el) => el?.getBoundingClientRect() ?? null);
      const tops = rects.slice(1).map((r) => r?.top ?? vh * 4);
      const locals = rects.map((r) => (r ? computeLocal(r.top, r.height, vh) : 0));
      const flow = computeFlow(tops, vh, bandTop());
      let idx = 0;
      rects.forEach((r, i) => {
        if (r && r.top <= vh * 0.5) idx = i;
      });
      const doc = document.documentElement;
      const max = Math.max(doc.scrollHeight - vh, 1);
      const section = SECTION_IDS[idx];
      if (root.dataset.section !== section) root.dataset.section = section;
      useSceneStore.getState().setScroll({
        progress: clamp(window.scrollY / max),
        flow,
        locals,
        section,
      });
    };

    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh: update });
    const anatomySt = anatomy
      ? ScrollTrigger.create({
          trigger: anatomy,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => useSceneStore.getState().setScroll({ anatomyProgress: self.progress }),
          onRefresh: (self) => useSceneStore.getState().setScroll({ anatomyProgress: self.progress }),
        })
      : null;
    update();

    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) ScrollTrigger.refresh();
    });
    window.addEventListener("resize", update);

    return () => {
      alive = false;
      window.removeEventListener("resize", update);
      st.kill();
      anatomySt?.kill();
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenis(null);
    };
  }, [reducedMotion]);

  return null;
}
