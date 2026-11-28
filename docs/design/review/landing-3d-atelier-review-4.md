# Design review 4: Calibre landing (final pass)

Method: fresh production build, served on port 3103, headless Chrome with software WebGL. Screenshots in a temporary folder outside the repository. A stale server from an earlier build was holding the port at first (unstyled page); it was killed and the capture redone. Impeccable critique was not run (manual critique against the approved brief).

Coverage, stated honestly: the full desktop set (1440x900: hero, precision at four positions, anatomy at nine, material, workshop, contact, loader, reduced motion, no WebGL) was captured. Of the desktop set I read hero, precision 0.5 and 0.62, anatomy 0.13, 0.5, 0.88, material 0.2, workshop, contact, loader, reduced contact and no-WebGL precision. On mobile (390x844) the capture was cut short at the request of the coordinator: read hero, precision 0.5, 0.62, 0.8, anatomy 0.5, 0.75, 0.97, material 0.2 and 0.55. NOT SEEN: mobile workshop, contact, end of page, loader, reduced motion and no-WebGL on mobile; desktop reduced-motion anatomy/matière/atelier and no-WebGL panels other than precision. Judgements below apply only to what was seen.

## Verdict
Ready to ship from a design point of view. The title/object collision, the mobile plate sliding over the object, the tiny mobile explode and the reduced-motion contact overlap of review 3 are all fixed in the frames I read.

## Fixed since review 3
- Mobile Précision and Matière: the object stays in the upper window and the text sits below it, no text on the object.
- Mobile anatomy: the explode is folded on two rows, all six parts visible, brass (arceau, tambour, cliquet) and steel (broches, manchon) distinguishable; a four-tick progress ruler with part names and the current tick in brass is in the plate.
- Desktop reduced-motion contact: the object is right of the form (no overlap with the e-mail field).
- No-WebGL precision: the final value "5,000 mm" is shown.
- Milestone copy for the frame ("Il porte la mesure en une seule pièce de laiton et la tient stable") is clearer.
- Loader wordmark large; Atelier quote wraps better; mobile Atelier object retreat visible in Matière 0.55.

## Problems

1. minor, loader (d-loader-loader.png): at 250 ms only a faint 1 px rule at mid height, wordmark and "0 %". The fill and lift were not observed. Acceptable to ship; a thin brass fill on the rule would make progress readable.
2. minor, desktop Précision (d-prec0.62.png): at the pinned moment the left 60 percent is empty paper with the object cropped at the right edge (frame and thimble cut at x=1440); the statement has scrolled away. It reads as macro and is within the "sparse" rhythm. Acceptable. Shifting the camera about 100 px left would centre the faces as the brief says.
3. minor, desktop Précision (d-prec0.5.png): the "5,000 mm" readout and a ruler sit above the object while the statement is scrolling out under the nav bar; the clipped heading at the top edge is just scroll position, not a defect.
4. minor, mobile Précision at 0.8 (m-prec0.8.png): large empty paper between the object and the anatomy heading. Acceptable transition spacing.
5. minor, desktop scene (d-hero.png, d-an0.13.png): pale cream end faces on the brass and a shadow ellipse that stays under the first part during the explode. Likely partly swiftshader. Acceptable; check on a real GPU.
6. minor, desktop Atelier (d-atelier-a.png): the quote still breaks on "Il lisait" with a short line. Add text-wrap: balance. Acceptable.
7. minor, desktop Contact (d-contact.png): the submit button is disabled grey with paper text, readable, reason stated beneath; the two-line heading "Décrivez la pièce à mesurer." is above the fold. Fine.
8. minor, headline "Un seul axe, quatre repères." with six parts visible: kept as in earlier reviews (four named milestones). Question below.

No blocking and no important issue found in what was seen.

## Generic-AI tells check
None found. No gradient text, glass or blur, glow, particles, icon rows, card grids, section numbers, label above every heading, coloured left borders, sparkle or emoji, em dashes, dark bands, bloom or grain. Single accent (brass). Montserrat 300 at display, 800 on part names and figures, 600 uppercase on units, as briefed. The graduated ruler is a real signature. Copy in French is concrete and free of the refused vocabulary. The fictive nature of the projects and quote is stated in the page footer. Contrast of body, labels and disabled button text is adequate. No horizontal scroll at 1440 (scrollWidth equals clientWidth in every desktop run); mobile scroll width not read back before the run was stopped. Console: only two Three.js deprecation or extension warnings.

## Acceptable to ship with
Problems 1 to 8 (all minor). The unseen mobile Atelier, Contact, end, loader, reduced-motion and no-WebGL frames are the only residual risk: they were fixed in the code path per the brief but were not verified in this pass. Review 3 flagged mobile Atelier and Contact as important; I could not confirm those fixes. The mobile Matière 0.55 frame (small whole object above the text) suggests the Atelier retreat is working.
