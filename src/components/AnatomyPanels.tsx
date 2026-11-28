"use client";

import { useSceneStore } from "@/shared/store";
import { milestoneIndex } from "@/lib/rig";
import { MILESTONES } from "@/shared/milestones";

// Crop rectangles (x, y, width) in CSS pixels of /poster-parts.webp (a 1440 x 320 strip of the exploded model), 4:3 each.
const CROPS: readonly [number, number, number][] = [
  [250, 5, 400],
  [650, 24, 250],
  [1085, 58, 180],
  [1270, 76, 140],
];

/** Four text panels in DOM order. The active one follows the milestone index. */
export function AnatomyPanels() {
  const active = useSceneStore((s) => milestoneIndex(s.anatomyProgress));
  return (
    <div className="panels">
      {MILESTONES.map((m, i) => (
        <article
          key={m.id}
          id={`anatomie-${m.id}`}
          className="panel"
          data-panel={m.id}
          data-active={i === active ? "true" : "false"}
          aria-labelledby={`anatomie-${m.id}-title`}
        >
          <figure className="crop" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/poster-parts.webp"
              alt=""
              loading="lazy"
              decoding="async"
              style={{
                aspectRatio: "1440 / 320",
                width: `${(1440 / CROPS[i][2]) * 100}%`,
                left: `${(-CROPS[i][0] / CROPS[i][2]) * 100}%`,
                top: `${(-CROPS[i][1] / ((CROPS[i][2] * 3) / 4)) * 100}%`,
              }}
            />
          </figure>
          <div className="panel-body">
          <h3 id={`anatomie-${m.id}-title`} tabIndex={-1} className="part-name">
            {m.title}
          </h3>
          <p className="body">{m.function}</p>
          <p className="tolerance">
            <span className="caption">Tolérance</span> <strong>{m.tolerance}</strong>
          </p>
          </div>
        </article>
      ))}
    </div>
  );
}
