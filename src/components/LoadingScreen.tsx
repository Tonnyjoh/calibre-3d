"use client";

import { useEffect, useState } from "react";
import { useSceneStore } from "@/shared/store";

/** Full-screen paper layer driven by the real loader progress. It lifts with a 400 ms clip reveal. */
export function LoadingScreen() {
  const progress = useSceneStore((s) => s.loadProgress);
  const loaded = useSceneStore((s) => s.loaded);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => setGone(true), 450);
    return () => clearTimeout(t);
  }, [loaded]);

  // Page content is inert while the loader covers it, so focus cannot reach hidden controls.
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("#contenu, .nav, .footer");
    els.forEach((el) => {
      if (loaded) el.removeAttribute("inert");
      else el.setAttribute("inert", "");
    });
    return () => els.forEach((el) => el.removeAttribute("inert"));
  }, [loaded]);

  if (gone) return null;
  const pct = Math.round(progress * 100);
  return (
    <div
      className={`loading-screen${loaded ? " lift" : ""}`}
      role="progressbar"
      aria-label="Chargement de la scène"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-hidden={loaded ? true : undefined}
    >
      <p className="wordmark">Calibre</p>
      <div className="loading-rule">
        <div className="loading-fill" style={{ transform: `scaleX(${progress})` }} />
      </div>
      <p className="loading-pct">{pct} %</p>
    </div>
  );
}
