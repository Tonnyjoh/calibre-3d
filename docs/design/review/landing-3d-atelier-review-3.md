# Design review 3: Calibre landing

Method: fresh production build, served on port 3103 (stopped afterwards), headless Chrome with software WebGL. Screenshots at 1440x900 and 390x844 in a temporary folder outside the repository (65 files): hero, precision at 0.2, 0.5, 0.62, 0.8, anatomy at nine positions, material at two, workshop at two, contact, page end, loader, reduced motion (every section plus two anatomy positions), no WebGL (every section plus the four panels). All read. Composition is judged, not frame rate. No horizontal scroll at either width (scrollWidth equals clientWidth), no console error (only two Three.js deprecation or extension warnings). Impeccable critique was not run (manual critique against the approved brief).

## Verdict
Desktop is now close to the brief: the title-over-object collision of review 2 is gone, all six parts read in the explode, per-part posters fix the no-WebGL panels, the gauge block and lens window are visibly better, the anatomy dimming is now readable. What is left is almost entirely mobile: in Précision and Matière the text plate slides over the object (the brief forbids text on the object), Atelier and Contact lose the object, and the anatomy explode is very small. Two desktop items remain from review 2 (reduced-motion contact, loader fill).

## Fixed since review 2
- Précision to Anatomie on desktop: no title across the object, ruler no longer cuts the frame.
- Desktop anatomy: six parts visible at 0.5 to 0.88 (arceau, enclume/broche, broche, manchon, tambour, cliquet), text column left, object right, four ruler labels with a brass marker.
- Gauge block is now a light polished block with a bevel; lens window has a visible rim and dark glass.
- Dimming of inactive parts is clearly visible (active part stays gold, others go dark brass).
- Mobile hero, mobile anatomy and mobile reduced anatomy now keep the object in the upper 55 percent with the panel below; reduced-motion mobile anatomy shows static explode views.
- Contact in reduced motion on mobile has the object above the form.
- No-WebGL anatomy panels: each panel shows its own part (broche, tambour, cliquet).
- Readout unit now sits on the baseline.

## Problems

1. important, mobile Précision (m-prec0.5.png, m-prec0.62.png): the paper plate rises over the canvas while the object is still on screen. At 0.5 the statement sits directly on the frame and the "5,000" readout is below it; at 0.62 the text is semi-transparent and drawn over the spindle, gauge block and frame, unreadable. Text on the object, against the brief and BR-4. At 0.8 the page is an object plus half a screen of empty paper. Fix: hold the plate at its resting position (object in the upper 55 percent) for the whole section and fade the plate in place instead of translating it over the canvas; start the next section's plate only after the object has left.

2. important, mobile Matière (m-mat0.55.png): "Des matières choisies pour vieillir sans bouger." overlays the sleeve and frame; the plate is translucent. Same cause and fix as 1. At 0.2 the state is correct (macro above, text below).

3. important, mobile Atelier and Contact (m-atelier-a.png, m-atelier-b.png, m-contact.png, m-end.png): at Atelier the object peeks as a brass sliver above the plate edge and then hides under the plate, leaving a visible shadow ellipse and a cut brass tip behind the quote; in Contact on the live page there is no object at all, only paper above the title (the brief puts the micrometer assembled beside the form). Reduced motion does show it (m-reduced-contact.png), so the live path is inconsistent. Fix: give Atelier a small whole micrometer in the upper window (scale 0.55) and Contact the hero pose in the upper window, as already done in reduced motion; never let the object slide under the plate.

4. important, mobile anatomy size (m-an0.5.png to m-an0.97.png, m-reduced-an-mid.png): all six parts are visible, but exploded the object is a 340 px by 30 px strip in the middle of a 400 px window, with a lot of empty paper above and below, and the parts are too small to read as brass versus steel. The stated title "Un seul axe, quatre repères." and the ruler with the four labels do not appear on mobile, so there is no sign of progress. Fix: tilt or fold the explode on mobile (stack on a diagonal, or rotate the axis about 30 degrees), scale to fill the window width, and keep a short progress ruler (four ticks, current name) in the plate.

5. important, reduced motion, desktop contact (d-reduced-contact.png): the spindle of the static micrometer still crosses the "Adresse e-mail" field (it reaches x=530, the field ends at x=619). Same defect as review 2 and it is on the page's one conversion form. The live page (d-contact.png) is correct (object right of x=800). Fix: use the live contact pose in reduced motion.

6. important, no-WebGL precision (d-nogl-precision.png): the readout shows a mid-count value ("3,688 mm", grey, in the middle of the settle) instead of the final "5,000 mm"; there is no object to justify a count. Fix: show the final value without animation whenever WebGL is off, as already done for reduced motion.

7. minor, loader (d-loader-loader.png, m-loader-loader.png): still a faint 1 px rule at mid height and a small "0 %" at the bottom left; the capture is at 250 ms, the fill was not observed. The wordmark is now large. A thin brass fill on the ruler would make progress readable at once.

8. minor, desktop Précision framing (d-prec0.2.png to d-prec0.8.png): the close-up crops the frame and the thimble at the right edge of the screen (frame cut at x=1440, sleeve starts off-screen). It reads as macro, but the object is not centered as the brief says ("faces horizontal and centered"); the centre of the faces is at about x=1040 to 880. Consider shifting 120 px left or reducing the dolly slightly.

9. minor, desktop Précision, empty frames: at 0.62 and 0.8 the left 40 percent is empty paper with a lone ruler, then the anatomy begins. Acceptable rhythm (tall sparse section) but the ruler floats at different heights (y=350, y=680) without relation to anything.

10. minor, Matière desktop transition (d-mat0.55.png): the object is small and lit with very pale cream end faces (overexposed to near #F5DFA0) while the next title "Trois réalisations de l'atelier." enters directly under it. Pale end faces also show on the hero frame. Lower the key-light intensity on the faces or add a little roughness.

11. minor, Atelier desktop (d-atelier-a.png): the quote breaks on forced short lines ("Il lisait" alone, then "le même chiffre qu'au premier jour."), a ragged rhythm. Let it wrap with text-wrap balance. Project names are now ink (good).

12. minor, copy (src/shared/milestones.ts:19): "Il referme la mesure" is unclear for a frame (it holds the measure, closes the loop). Suggest "Il porte la mesure en une seule pièce de laiton et la tient stable." Other copy in French is concrete, short and free of the refused vocabulary.

13. minor, no-WebGL (d-nogl-matiere.png, d-nogl-precision.png): outside the hero the left or right 55 percent of the screen is empty paper (Matière has an empty left half). Either reuse the per-part poster crops (brass, steel, glass) in Matière or collapse the empty column.

14. minor, anatomy contact shadow (d-an0.5.png to d-an0.88.png): the soft shadow is now smaller but still a single blob under the first third of the explode, not under the parts as they separate.

## Generic-AI tells check
None found. No gradient text, glass or blur panels (the mobile plate is a translucent paper tone, which is the bug in 1 and 2, not a blur effect), glow, particles, icon rows, card grids, section numbers, small label above every heading, coloured left borders, sparkle or emoji, em dashes, dark bands. One accent only (brass). Montserrat 300 at display, 800 on part names and figures, 600 uppercase on units: as briefed. Contrast of body, labels and the disabled button text is adequate (disabled button is ink-soft grey with paper text, readable, reason stated underneath).

## Assumptions and questions
- The "quatre repères" title with six parts visible is read as four named milestones; unchanged from review 2, please confirm.
- Hero at 0 percent (loader) was only captured at 250 ms; the lift animation and the fill were not observed.
- Software WebGL: the pale end faces (item 10) may be partly a swiftshader rendering difference; check on a real GPU.
