# Sig Fig Slice! (Measurement & Sig Figs)

Arcade game for CHEM 3A (Ch 1) and CHEM 1A (OpenStax 1.4–1.5). Live at https://itsdrdan.github.io/sigfigslice/ (once pushed).

Current version: 1.0

Measurement crystals fly up; swipe (or tap) the ones that match the target. A wrong slice or a missed right one freezes the game with the reason and the class method card. Slice School (8 lessons) → Slice Levels (19, 3 stars each) → Slice Rush and the Skill Check (10 questions like the test). Mistakes come back in the next Skill Check and a Fix-it round.

Topics: counting sig figs (Dr. Dan's trailing-zero rule: no decimal point → trailing zeros are placeholders), exact vs measured, the estimated digit, rounding, × ÷ (fewest sig figs), + − (fewest decimal places), reading a ruler / graduated cylinder / thermometer, metric prefixes.

- Deep links: `?course=3A|1A`, `?mode=learn|levels|rush|check`, `&level=N`; `?mute=1` for silent testing.
- Check: `node tools/check.js [index.html] [rounds]` (default 1500). It loads the CORE block and recomputes every sig-fig count, rounding, math answer, instrument reading and prefix conversion with its own arithmetic, checks every trap's reason, the trailing-zero rule, the number display rule and the Skill Check.
- Art: see `ART-BRIEF.md`. The game runs without pictures (drawn logo, emoji badges).

## Versions
- v1.0 (2026-12-16): first release.
