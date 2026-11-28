# Design direction: Calibre (atelier de précision)

Written by the design agent. Impeccable `shape` was used in reduced form (no interview, no comps). Assumptions are marked ASSUMPTION.

## Mode

Persuade, with Experience built into it. The visitor must decide and act (write through the contact form) and, on the way there, experience the work: watching one micrometer come apart and go back together is the proof of the studio's 3D finish. The audience is portfolio visitors and prospective clients of a web studio, so the object is the pitch and the copy is short.

What follows from this:
- The 3D object leads from the first viewport and the interface recedes around it. Text never competes with the object in the same band of the screen.
- The design may go far on the object, the scroll choreography and the typography at display size. It stays plain everywhere else: no decorative chrome, no cards, no badges.
- The contact form is the one conversion point and gets the calmest, most legible treatment on the page.
- Every piece of information must survive without 3D (BR-4): the DOM carries the full text and the poster carries the object.

## Direction

The page is a calibration certificate that happens to be alive. One brass and steel micrometer sits on warm paper, lit like a product shot on a bench, and everything else (measure lines, tolerances, part names, the readout) is set as if it had been printed by a metrology lab: tabular figures, hairline rules, generous empty paper. The signature is the graduated hairline: thin ruled lines with tick marks that act as the section dividers and as the progress indicator of the pinned anatomy, so the interface itself reads as a measuring instrument and not as a template.

Montserrat is a client choice and is used against its usual startup default: light weight at very large size, tight tracking, sentence case, and heavy weight only for part names. The typography is the stand-in for engraving on a tool.

## Typography

One family, as the user pinned: Montserrat, variable (weights 300 to 800), from Google Fonts, SIL Open Font License 1.1. Load through `next/font/google` (self-hosted at build, no runtime request to Google), subsets latin and latin-ext, `display: swap`, only the weights used. French accents must be covered. Enable `font-variant-numeric: tabular-nums` on all measurements (Montserrat supports tnum).

Why: pinned by the user (BR-2). Montserrat's wide geometric capitals echo the engraved sans lettering found on measuring tools, which is the angle used to justify it. Hierarchy has to come from weight, size and tracking alone, since there is no second face.

Rules for a single-family system:
- Display: weight 300, tracking -0.035em, line-height 0.98, sentence case. Never uppercase for display.
- Part names and the three precision figures: weight 700 to 800, tracking -0.01em, to contrast against the 300 display.
- Small caps style text (tolerance, unit, caption): weight 600, uppercase, tracking +0.12em, 0.75rem. Used only for units and the tolerance field in anatomy panels, never as a label above every heading.
- Body: weight 400, 1.0625rem (17px), line-height 1.6, measure 58ch max, color ink at 80% strength.

Scale (fluid, 1.333 ratio, clamp between 390 px and 1440 px):

| Role | Size | Weight | Tracking | Line-height |
|---|---|---|---|---|
| Hero title | clamp(3.25rem, 9.5vw, 9rem) | 300 | -0.035em | 0.98 |
| Section statement | clamp(2.25rem, 5.2vw, 5rem) | 300 | -0.03em | 1.02 |
| Part name (anatomy) | clamp(1.75rem, 3vw, 2.75rem) | 800 | -0.02em | 1.05 |
| Subtitle and lead | clamp(1.125rem, 1.6vw, 1.5rem) | 400 | 0 | 1.45 |
| Body | 1.0625rem | 400 | 0 | 1.6 |
| Unit, tolerance, caption | 0.75rem | 600 | +0.12em | 1.3 |
| Button | 0.9375rem | 600 | +0.02em | 1 |

The three precision figures are set at section-statement size, weight 800, tabular, inside one sentence line and not in a row of boxes (see Layout).

## Color

Light mode only (BR-2, user pinned). Reason for light: brass and steel read as objects on a pale bench with soft reflections; on dark the same materials fall into the stock "premium dark 3D" look. A paper ground also makes the printed-certificate idea work.

Tokens (all contrast figures against `--paper`):

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--paper` | #F3F0EA | page background, scene clear color matches it | n/a |
| `--paper-deep` | #E9E4DA | alternate band (Matière, Atelier) | n/a |
| `--ink` | #1C1B18 | headings, buttons | 15.6:1 |
| `--ink-soft` | #4A4741 | body text | 8.1:1 |
| `--rule` | #CFC9BC | hairlines, ticks, input borders | decorative |
| `--brass-text` | #8A5F17 | the single accent in text and links | 4.9:1 |
| `--brass` | #B98A3E | accent fills in non-text use (progress tick, focus ring offset fill) | decorative |
| `--steel` | #5B6068 | secondary captions | 5.6:1 |
| `--error` | #A12D22 | form error text | 6.2:1 |
| `--ok` | #2F6B3F | form success text | 6.0:1 |

Rules: one accent only (brass). No gradients on the page; the scene carries all tonal variation. Dark paper-deep bands are not allowed; the deepest value on the page is ink on paper. Buttons: primary is ink fill with paper text; secondary is a hairline outline.

ASSUMPTION: the warm off-white is chosen to sit with brass; if the user wants a cooler white, change `--paper` to #F2F3F2 and keep the rest.

## Layout and motion

Global: 12-column grid, 24 px gutters on desktop, 16 px side gutter on mobile (390 px, no horizontal scroll). Section padding 18vh top and bottom. Left-aligned text, asymmetric: text takes columns 1 to 5 or 8 to 12, the object lives in the free columns and may overlap text columns at the extremes only when the text is behind nothing (the text always stays above the canvas in z-order, BR-4). The canvas is one fixed full-viewport layer behind the DOM, with the paper color as clear color so the object appears to sit on the page itself.

Dividers between sections: the graduated hairline (1 px `--rule`, ticks every 8 px, a longer tick every 40 px, drawn in CSS with a repeating linear gradient used as a ruler, not decoratively tinted). It is a ruler, which is the exception to the no-gradient rule.

Navigation: a thin top bar, wordmark left (Calibre, weight 800), three text links (Anatomie, Atelier, Contact) and one outline CTA right. No hamburger icon on mobile: show wordmark and CTA only.

Scene materials (BR-5, built in code with R3F, `MeshPhysicalMaterial`):
- Brass (frame, thimble knurl, ratchet): color #C79A4A, metalness 1, roughness 0.32, anisotropy 0.6 with brushed direction along the part length, clearcoat 0.1. A procedural brushed normal map generated in a canvas (no external texture).
- Steel (anvil, spindle): color #D7D9DC, metalness 1, roughness 0.18, clearcoat 0.3. The anvil and spindle faces are mirror polished (roughness 0.05).
- Sleeve: satin chrome (metalness 1, roughness 0.28) with engraved graduations as a canvas texture, black ink lines on silver; the thimble carries 50 divisions.
- Dial glass is not in the 6 parts; the Matière section shows glass as a small lens window on the sleeve (transmission 1, thickness 0.4, ior 1.5, roughness 0.02) and must be added as geometry of `sleeve`, not as a new part id.
- Ground: none. A soft contact shadow (drei `ContactShadows`, opacity 0.18, blur 3, color ink) on `high`, a baked blob shadow on `low`.

Lighting: image-based light from a studio HDRI approximated by drei `Environment` with `Lightformer`s (no downloaded HDRI file): one large warm softbox top left (intensity 3, color #FFF3DD), one narrow cool strip right (intensity 1.2, color #E6EEF7) to give steel its edge line, one low white fill. One directional light only for the contact shadow on `high`. Tone mapping ACES, exposure 1.0, sRGB output. No bloom, no depth of field, no film grain.

Section by section (progress is the page-owned `SceneState`, the camera and part offsets are pure functions of it, scrub bidirectional per AC-4):

1. Hero. Left: title (hero size, two lines), subtitle, primary CTA that scrolls to Contact, secondary text link to Anatomie. Right: the whole micrometer, three-quarter view, slow idle rotation (0.05 rad/s) that stops being applied once scrolling begins. A hairline ruler runs along the bottom edge. Loading screen disappears into this view without layout shift (reserve the canvas space).
2. Précision. One strong sentence at section-statement size with the three figures embedded inside it as inline bold tabular numbers (for example tolerance, repeatability, resolution), set on one measure line, no cards, no repeated icon, no row of identical blocks. The camera dollies in to the measuring faces (anvil and spindle) at f ≈ 60 mm equivalent, the object turns so the faces are horizontal and centered. This is the one authored motion moment, see below.
3. Anatomie (pinned, about 400vh of scroll). The object is centered-right. `anatomyProgress` 0 to 1 pulls the six parts apart along the main axis in a measured explode (parts keep a shared axis, no spinning, no overshoot, ease `power2.inOut` per segment, offsets proportional to anatomyProgress, no jumps). Camera orbits at most 35 degrees total. Milestones at 0.0, 0.25, 0.5, 0.75 swap a text panel in the left column: part name (800), function (body), tolerance (unit style with its value in 700). The panel changes with a 240 ms cross-fade and 12 px vertical shift; the active part is the only one lit at full intensity while the others drop to 55 percent envMapIntensity so the eye finds it without any outline or glow. A vertical graduated hairline on the page's left edge marks progress, with four labelled ticks at the milestones (labels are the part names, no numbering). At the end of the pin the parts reassemble in the final 15 percent of the scroll so the object leaves the section whole.
4. Matière. `--paper-deep` band. Camera goes macro: close-up on the thimble knurl and sleeve engraving, then the lens window, with depth of field off and a shallow orbit of 20 degrees. Copy: three short material notes (brass, steel, glass) set as a single text column with weight-800 material names inline, not a three-card grid. Brass roughness and the light strip angle are driven by scroll so the highlight travels across the brushing (the only per-material scroll response).
5. Atelier. The object retreats to a small, mostly off-canvas position (scale 0.55, bottom right) and stops reacting to scroll. Three fictive projects as a vertical list of three rows of different heights and different layouts (name, one line of context, a thin hairline), not three identical cards; each row's name enlarges on hover and keyboard focus (font-weight 300 to 800 via the variable axis is not used, only size and color change to avoid reflow). Then a quote at section-statement size, with attribution in unit style. All fictional content is marked as such in the page footer.
6. Contact. Form in columns 1 to 6: name, e-mail, message, each with a visible label above the field (real label element), 1 px `--rule` border, 4 px radius. Submit button ink fill. Beside it, columns 8 to 12, the micrometer sits assembled in its hero pose, rotating slowly again. Footer: hairline, wordmark, legal line, no social icon row.

Authored motion moment (the only one beyond the scroll scrub): in Précision, as the section reaches 60 percent, the spindle closes onto a steel gauge block (code-built box, 5 mm) between anvil and spindle, the thimble turns, and the drum readout (an HTML text overlay, tabular, weight 700, `0,000` to `0,001 mm` style value) counts up and settles with a single 120 ms hold. It plays once on entry, is scroll-bound in reverse (AC-4), and is skipped with reduced motion where the final readout is simply shown.

Rhythm: alternate tall sparse sections (Hero, Précision, Matière) with dense ones (Anatomie panels, Atelier list). Vertical spacing steps 8 / 16 / 24 / 48 / 96 / 192 px. No section repeats the layout of its neighbour. Scroll smoothing with Lenis at lerp 0.1; scroll ends cleanly at the contact form, which is never covered by the canvas interaction.

Responsive (390 px): the canvas stays fixed; the object is framed in the upper 55 percent and text takes the lower 45 percent as a bottom sheet area over paper (text on a solid `--paper` plate with a hairline top, so the object is never behind the text). Anatomy panels sit in that lower area. DPR cap 1.5, shadows off, `quality: "low"` uses the baked blob shadow and no anisotropy.

## States

- Loading: a paper-colored full-screen layer with the wordmark and one hairline ruler across the viewport that fills from 0 to 100 percent with real loader progress (drei `useProgress`), the percentage in tabular type, weight 600, bottom left. It lifts away with a 400 ms vertical clip reveal. No spinner, no logo animation. The canvas space is reserved, so no layout shift (AC-14).
- WebGL fallback (AC-6, EC-1, EC-5): `/public/poster.webp` is rendered as an `<img>` at the same position and size as the canvas, with alt text describing the micrometer. All sections remain readable; Anatomie becomes a static sequence of four panels each with the poster crop. On context loss the canvas is replaced by the poster with no console error. The poster must be made from the actual scene (same lighting) and be below 120 kB.
- Reduced motion (AC-5): Lenis off, no pin, no scrub. The object is fixed and each section shows a static view (hero three-quarter, precision macro of the faces, four static explode views for anatomy, material close-up, small, contact). Transitions become instant cross-fades of 0 ms, the authored moment shows its final value. Hover enlargement stays (it is user driven).
- Form: empty (labels visible, button enabled only when form is not invalid per AC-9: disabled while the e-mail is invalid, with the disabled reason stated in the error text); error (text under the field in `--error`, field border `--error` 2 px, message specific such as "Saisissez une adresse e-mail complète, par exemple nom@exemple.fr", linked by `aria-describedby`, announced by `aria-live="polite"`); success (the form is replaced by a confirmation block of equal height with a plain sentence confirming that nothing has been sent, since the send is local, in `--ok`, and a link to start a new message; no checkmark icon animation). No network request (AC-10).
- Focus (AC-11): 2 px solid `--ink` outline, 3 px offset, on paper bands; a second inner ring in `--paper` so it stays visible on ink buttons. Never removed. Skip link to main content first in tab order. The pinned anatomy is keyboard reachable: its four panels are in DOM order and each is a focusable heading target.
- Background tab (EC-4): `frameloop` set to `demand` while hidden.

## References

Consulted in Claude in Chrome (public pages only, no login, one tab opened and closed, cookie banner left untouched).

- https://www.awwwards.com/websites/3d/ : SEEN (screenshot of the first rows, Snapa, wawwww, Exponential, BASSDRUM and others). Take: the strongest entries put one object large against a calm ground and let a very large grotesque title overlap or sit next to it; the title scale versus the object scale is the hierarchy. Reject: the dominant dark, grain-and-bloom cinematic treatments and neon data-viz palettes seen on many entries; layouts and brands of the named sites.
- https://horizonx.so : SEEN (library page screenshot: Lotus Perfume, Meridian Runway, Alder & Stone, Bloom Widgets, dark shader tiles) plus text fetch. Take: Alder & Stone shows a pale ground with a fine wireframe object and very large light-weight headline, which supports the choice of light weight at huge size on a pale field; Meridian Runway shows a dense side panel next to a hero object, a model for how the anatomy text panel can sit by the object. Reject: Lotus Perfume's pastel gradient and glow, Bloom Widgets' saturated gradient tiles, and the dark tiles; the premium paywalled templates are not copied in any way.
- https://www.awwwards.com category pages other than 3D: NOT CONSULTED.
- Dribbble: NOT CONSULTED. Browser time was spent on the two sources above. No Dribbble visual is described here.
- The user's four Facebook reels (laptop mockup, "Precision where it matters" on a light background, Tesla-style flying car, AI landing pages): NOT SEEN by the design agent; only their description in the brief was used. Taken from the description: product on a light background, scroll-pinned reveal of an object, camera movement tied to scroll. Rejected: the flying car's cinematic dark sky and the AI-landing-page template look.

## Refused

- Em dashes and en dashes in interface text and in these documents; numeric ranges are written with "à" or a comma.
- Generic faces as the main voice. Montserrat is the user's pinned choice; it is kept, but used as light display and heavy part names, never as the default bold-everything startup setting.
- Purple or blue gradients, gradient text, glass or blur panels, glowing orbs, particles, mascots (BR-1).
- A grid of identical icon cards for materials, projects or figures; three-box big-number metric row for the precision figures.
- A small label above every heading, section numbers, "01 / 02" stepper counters on the anatomy.
- Sparkle, star, magic-wand icons; emoji; decorative icons; checkmark animation on success.
- Colored left borders on panels or quotes; hard offset shadows; heavy drop shadows on cards.
- Dark mode, dark cinematic bands, bloom, grain, film look on the scene.
- Marketing filler: "seamless", "elevate", "unlock", "effortless", "powerful", "not X, but Y" constructions, lists of three by reflex in the copy. The three precision figures and three projects are required by the spec; they are written as a sentence and as an irregular list, not as a symmetrical triplet.
- Stock HDRI downloads, GLB of uncertain license, and any external 3D asset (BR-5).
- Auto-playing scroll jacking beyond the scrub; no scroll hint arrows bouncing; no cursor follower.
