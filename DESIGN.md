# Weather: design notes

Surface mode: Operate (a person checks the weather and decides something). Clarity first; the
atmosphere is the one expressive move.

## Direction
- Signature move: the sky. The whole page sits on a live sky (sun, moon, stars, clouds, rain, snow,
  fog, lightning) that follows the real conditions and time of day, and cross-fades when they change.
- Everything else is quiet: one panel style, one type family, one radius scale.

## Tokens
- Ink: #f5f9ff; secondary rgba(228,238,255,.82); tertiary rgba(214,227,252,.66) (all tinted from the sky, never grey)
- Panel scrim: rgba(8,14,27,.52) + 14px blur (used only for legibility over the moving sky)
- Accents: cool #8ecbff (rain chance, cold end of range bars), warm #ffd27a (sun, warm end, markers)
- Type: Hanken Grotesk, weights 300 to 700, tabular numerals. Display max 6rem; no all-caps labels, no eyebrows.
- Radius: panels 1.25rem, controls fully round.

## Motion thesis (GSAP via useGSAP, CSS for loops and press feedback)
- Focal moment: first load only. Hero lines then panels settle in, under 1 s total.
- Refresh (new place or units): temperature counts to its new value; curve and range bars redraw.
- Feedback: press scale .97 in 160 ms, dropdown pop 150 ms, unit pill slide 200 ms. Ease-out curves only.
- Sky loops are CSS, pause when the tab is hidden. Nothing animates on scroll.
- Reduced motion: no travel, no counting, no particles. Opacity fades and state changes remain.
