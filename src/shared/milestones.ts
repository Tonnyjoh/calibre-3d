import type { Milestone, SectionId } from "./contract";

export const SECTION_IDS: readonly SectionId[] = [
  "hero",
  "precision",
  "anatomy",
  "material",
  "workshop",
  "contact",
];

export const MILESTONES: readonly Milestone[] = [
  {
    id: "m1",
    at: 0.0,
    part: "frame",
    title: "L'arceau",
    function:
      "Il porte la mesure en une seule pièce de laiton et la tient stable. Usiné dans la masse, vieilli avant la finition pour ne plus bouger.",
    tolerance: "0,002 mm",
  },
  {
    id: "m2",
    at: 0.25,
    part: "spindle",
    title: "La broche",
    function:
      "Elle avance d'un demi-millimètre par tour sur un filetage rectifié. Sa face polie vient serrer la pièce contre l'enclume.",
    tolerance: "0,001 mm",
  },
  {
    id: "m3",
    at: 0.5,
    part: "thimble",
    title: "Le tambour",
    function:
      "Cinquante graduations en font le tour, soit un centième de millimètre par division. On y lit la fraction du tour en cours.",
    tolerance: "0,005 mm",
  },
  {
    id: "m4",
    at: 0.75,
    part: "ratchet",
    title: "Le cliquet",
    function:
      "Il patine à un couple constant, pour que deux mains différentes serrent la pièce avec le même effort.",
    tolerance: "10 % du couple",
  },
];
