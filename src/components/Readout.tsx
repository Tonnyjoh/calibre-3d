"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useSceneStore } from "@/shared/store";
import { readoutMicrons } from "@/lib/rig";

const format = (microns: number) => {
  const mm = Math.floor(microns / 1000);
  const frac = String(microns % 1000).padStart(3, "0");
  return `${mm},${frac}`;
};

/** Drum readout: counts to the gauge block value as the spindle closes, then settles after a 120 ms hold. */
export function Readout() {
  const local = useSceneStore((s) => s.locals[1] ?? 0);
  const reduced = useSceneStore((s) => s.reducedMotion);
  const webgl = useSceneStore((s) => s.webgl);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [settled, setSettled] = useState(false);

  // No object to justify a count without WebGL or with reduced motion: show the final value.
  const still = !mounted || reduced || !webgl;
  const microns = still ? 5000 : readoutMicrons(local);
  const done = microns === 5000;

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setSettled(true), still ? 0 : 120);
    return () => {
      clearTimeout(t);
      setSettled(false);
    };
  }, [done, still]);

  return (
    <p className={`readout${settled ? " settled" : ""}`}>
      <span className="caption">Lecture sur cale de 5 mm</span>
      <span className="readout-value" aria-hidden="true">
        {format(microns)} <span className="unit">mm</span>
      </span>
      <span className="sr-only">5,000 mm</span>
    </p>
  );
}
