"use client";

import { useEffect, useRef } from "react";
import { useSceneStore } from "@/shared/store";
import { MILESTONES } from "@/shared/milestones";
import { milestoneTarget } from "@/lib/rig";
import { scrollToAnatomy } from "@/lib/scroller";

/** Vertical graduated hairline: progress marker plus four labelled ticks, one per milestone. */
export function AnatomyRuler() {
  const marker = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const apply = (p: number) => {
      // The CSS places the marker: down the left edge on wide screens, along the top on narrow ones.
      marker.current?.parentElement?.style.setProperty("--p", String(p));
    };
    apply(useSceneStore.getState().anatomyProgress);
    return useSceneStore.subscribe((s) => apply(s.anatomyProgress));
  }, []);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, index: number, id: string) => {
    const root = document.documentElement;
    const stacked = root.dataset.webgl === "false" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (stacked) return;
    e.preventDefault();
    scrollToAnatomy(milestoneTarget(index), () => {
      // Wait for the active panel to render before moving focus into it.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => document.getElementById(`anatomie-${id}-title`)?.focus({ preventScroll: true })),
      );
    });
  };

  return (
    <nav className="anatomy-ruler" aria-label="Pièces du micromètre">
      <div className="vruler" aria-hidden="true">
        <div className="vmarker" ref={marker} />
      </div>
      <ul>
        {MILESTONES.map((m, i) => (
          <li key={m.id} style={{ ["--at" as string]: m.at } as React.CSSProperties}>
            <a href={`#anatomie-${m.id}`} data-anatomy-target={m.at} onClick={(e) => go(e, i, m.id)}>
              {m.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
