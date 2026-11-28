# Design review 2: Calibre landing

Method: fresh production build, served on port 3103 (stopped afterwards), headless Chrome with software WebGL. Screenshots at 1440x900 and 390x844 in a temporary folder outside the repository: hero, precision at 0.2, 0.5, 0.62, 0.8, anatomy at nine positions, material at two positions, workshop at two, contact, page end, loader, reduced motion (every section plus two anatomy positions), no WebGL (every section plus the four panels). All were read. Composition is judged, not frame rate. Impeccable critique was not run (manual critique against the approved brief).

## Verdict
Large step forward from review 1. The headline defects are fixed: all six parts are visible and fit in the explode on desktop and mobile, anatomy panels no longer sit on the object, the title now says "quatre repères" for four milestones, the mobile plate keeps the object up top in most states, the loader wordmark is bigger, the disabled button is readable. What remains is mostly the transitions between sections, the mobile Précision and Atelier/Contact states, and reduced motion at contact.

## What matches the brief
- Tokens, light only, one brass accent, ink buttons, hairline rulers with ticks: faithful. No gradients, no cards, no icons, no em dashes seen.
- Typography: Montserrat 300 display, 800 part names and the figures, 600 uppercase for TOLERANCE and units: faithful. Hero and Matière headings are strong.
- Copy in French is concrete and free of the refused vocabulary. Fiction is flagged twice (testimonial caption, footer).
- Atelier is an irregular list (three offsets, three widths), not three cards. Précision figures are inline in one sentence, not a metric row.
- Anatomy desktop: object centered-right, text column left under the title, vertical ruler with four named ticks and a brass marker that tracks the right label at 0.38, 0.63, 0.75, 0.88, 0.97. All six parts read, assembled at 0.97.
- Materials: brushed brass with knurl, satin sleeve with engraving, polished steel, soft contact shadow, warm paper ground. Convincing in the Matière macro.

## Problems

1. important, Précision to Anatomie transition, desktop (d-prec0.62.png, d-prec0.8.png): the next section's title "Un seul axe, quatre repères." is drawn across the frame and anvil while the object is still large, and the section ruler cuts through the micrometer. Text over object, which the brief forbids. Fix: keep the object clear of the title band (move or shrink it earlier, or delay the title until the object has left that area), and end the ruler before the object.

2. important, mobile Précision (m-prec0.62.png, m-prec0.8.png): the plate rises over the canvas as you scroll, so at 0.62 the object is gone and the top strip is empty paper, and at 0.8 the micrometer is a thin sliver cut at the right while "5,000 mm" sits above it. The object is also cropped to a tight crop of the frame in every mobile Précision shot, and the lower half of the screen is blank in Précision and in anatomy. Fix: keep the canvas window fixed at the upper 55 percent for the whole section, frame the faces fully inside 390 px, and use the plate area without leaving half of it empty.

3. important, reduced motion: on desktop contact (d-reduced-contact.png) the spindle of the static micrometer crosses the e-mail field; the object overlaps the form on the one screen that must stay calm. On mobile (m-reduced-anatomie.png, m-reduced-an-mid.png) the object is not shown at all in the anatomy panels, so reduced motion on phone loses the four static explode views the brief asks for (only a tiny brass marker at the right edge). Fix: use the live-page contact pose (object right of x=700) in reduced motion, and give the mobile anatomy panels a static explode view in the upper area.

4. important, no WebGL: the per-panel crops (d-nogl-an-m2.png, m-nogl-an-m2.png, d-nogl-an-m4.png) are hard-edged rectangles and do not frame the named part. "La broche" shows the anvil, the frame and a stub of rod; "Le tambour" is cut at the thimble start. They read as accidental crops of one poster. The precision screen (d-nogl-precision.png) shows a large empty band above the text, and mobile Matière shows an empty 55 percent block (m-nogl-matiere.png). Fix: crop each panel around its own part with an edge matched to the paper (or per-part posters), and drop the empty object band outside the hero in no-WebGL.

5. minor, gauge block (d-prec0.5.png, d-prec0.62.png, d-an0.88.png): flat mid grey with no steel reflections; next to the polished spindle it looks matte and unfinished. It needs the steel material of the brief. At 0.2 the spindle is open on the right, which is fine for the authored motion.

6. minor, lens window (d-mat0.2.png): a barely visible pale disc on the sleeve. The brief shows glass as a small lens window; it needs a visible rim or refraction.

7. minor, anatomy emphasis (d-an0.38 to d-an0.75): dimming inactive parts to 55 percent is almost invisible in stills; the active part does not stand out. Push the dimming further.

8. minor, anatomy shadow: the contact shadow stays as one blob centred under the assembled position, so during the explode it floats under the gap between pieces. Shrink or split it with the explode.

9. minor, Atelier and Contact on mobile (m-atelier-a.png, m-contact.png): the object has left the canvas, leaving a blank paper strip at the top of Atelier and nothing beside the form. A small micrometer there would make the plate feel intentional.

10. minor, Atelier desktop (d-atelier-a.png): project names are ink-soft grey, weak next to the 300 display; check hover brings them to ink. The quote runs four lines at statement size.

11. minor, loader (d-loader-loader.png): at 0 percent the ruler is a faint 1 px rule with no visible fill and the percentage is small. A thin brass fill on the ruler (non-text accent use is allowed) would show progress at a glance.

12. minor, Précision readout (d-prec0.2.png): the unit "MM" sits well below the baseline of the figure; align it to the baseline.

## Generic-AI tells check
None found: no gradient text, glass or blur panels, glow, particles, icon rows, card grids, section numbers, small label above each heading, coloured left borders, sparkle or emoji, em dashes, dark bands.

## Assumptions and questions
- The anatomy title promises four repères while six parts are visible; read as four named milestones (frame, spindle, thimble, ratchet) with anvil and sleeve travelling with them. Confirm this is the intended story.
- The loader was captured only at 0 percent; the fill and the 400 ms lift were not observed.
