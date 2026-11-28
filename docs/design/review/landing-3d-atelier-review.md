# Design review: Calibre landing

Method: production build served on port 3103, headless Chrome (software WebGL, composition judged, not fps), screenshots at 1440x900 and 390x844 of hero, precision (several scroll positions), anatomy (0.05, 0.3, 0.55, 0.8, 0.97), material, workshop, contact, loader, no-WebGL (desktop and mobile) and reduced motion. Impeccable critique was not run (manual critique against the brief). Screenshots were kept outside the repository.

## What matches the brief
- Palette, light mode only, paper ground, one brass accent, ink buttons, hairline rulers with ticks: faithful.
- Montserrat 300 at display size with tight tracking, 800 for part names and figures, uppercase 600 for units: faithful. Hero is strong and calm.
- Copy in French is short and specific; no filler phrases from the refused list; no em dashes seen; fictional content flagged in quote caption and footer.
- Hero composition is good: object right, text left, no pixel overlap. Poster fallback looks like the real scene.
- Material macro (knurl, engraving, lens window) is convincing. Explode is readable at 0.3.

## Problems
1. important: Anatomy explode overflows the viewport on desktop. At 0.55 and 0.8 the frame is cut at the left edge and drawn under the vertical ruler and its labels ("Le tambour", "La broche" overlap the brass). The anvil is off-screen, so only five of six parts show. Recenter or reduce the explode span so all parts fit right of x=180. Same on mobile: sleeve, anvil and frame cropped at 0.3 to 0.8.
2. important: Text over the object. Material section desktop (scroll about 0.35): body copy crosses the sleeve and thimble (ink-soft on brass, about 3:1). Atelier heading "Trois réalisations de l'atelier." crosses the frame while the object is still large. Precision at 0.62: the section ruler cuts through the micrometer. Reduced motion: precision statement, anatomy panel and material heading all sit on the fixed object. Move the object out of the text columns in each state.
3. important: Mobile plate hides the object during Précision and Matière. The plate covers the fixed canvas, so the authored spindle moment and readout are almost never seen with the object. Keep the object in the upper 55 percent for the whole of those sections.
4. important: No-WebGL state. Desktop shows the fixed poster and the per-panel crop at once (two micrometers, hard-edged crop box). Mobile crops are cut mid-part and sit under the text. Use one poster at a time, with crops framing a whole part.
5. minor: The gauge block is a flat matte grey box without steel shading and the spindle stays open around it in the captured frames; it reads as a placeholder.
6. minor: Anatomy ruler marker sits about 20 px below its label at 0.05 and 0.3. Title "Six pièces, un seul axe." leaves "axe." alone on line two. Title says six parts but only four are named.
7. minor: Disabled submit (#8d8a83 with paper text) is about 3.2:1; the hint explains it, darken the label or fill.
8. minor: Mobile statements use line-height 1.02, lines nearly touch; use about 1.15 under 820px. Mobile hides the vertical ruler, so no milestone progress there.
9. minor: Loader wordmark is small for a screen that stays visible for seconds.
