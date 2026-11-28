"use client";

import { useEffect } from "react";
import { useSceneStore } from "@/shared/store";

/**
 * Keeps the anatomy title, panels and ruler hidden until the section is pinned, so they never
 * cross the object while it is still large on its way in. Without JS the attribute is never set.
 */
export function AnatomyGate() {
  useEffect(() => {
    const section = document.getElementById("anatomie");
    if (!section) return;
    const apply = (s: ReturnType<typeof useSceneStore.getState>) => {
      const wait = !s.reducedMotion && s.webgl && s.flow < 1.97;
      section.toggleAttribute("data-wait", wait);
    };
    apply(useSceneStore.getState());
    const unsub = useSceneStore.subscribe(apply);
    return () => {
      unsub();
      section.removeAttribute("data-wait");
    };
  }, []);
  return null;
}
