# Sig Fig Slice! (Measurement & Sig Figs)

Arcade game for CHEM 3A (Ch 1) and CHEM 1A (OpenStax 1.4–1.5). Live at https://itsdrdan.github.io/sigfigslice/ (once pushed).

Current version: 1.0

Measurement crystals fly up; swipe (or tap) the ones that match the target. A wrong slice or a missed right one freezes the game with the reason and the class method card. Slice School (8 lessons) → Slice Levels (19, 3 stars each) → Slice Rush and the Skill Check (10 questions like the test). Mistakes come back in the next Skill Check and a Fix-it round.

Topics: counting sig figs (Dr. Dan's trailing-zero rule: no decimal point → trailing zeros are placeholders), exact vs measured, the estimated digit, rounding, × ÷ (fewest sig figs), + − (fewest decimal places), reading a ruler / graduated cylinder / thermometer, metric prefixes.

- Deep links: `?course=3A|1A`, `?mode=learn|levels|rush|check`, `&level=N`; `?mute=1` for silent testing. Any deep link scrolls straight to the game.
- `?try=count|exact|place|round|muldiv|addsub|read|prefix` plays one card type (5 right to finish, nothing saved); narrow it with `&zk=plain|interior|leading|trailDec|trailWhole|wholePoint`, `&sci=1`, `&range=small|mid|big`, `&inst=ruler|cyl10|cyl100|thermo` or `&two=1`.
- **vet.html**: Dr. Dan's vetting checklist for the Study Hub (about 15 minutes): one muted link per mode, lesson, level and card type, a tick box beside each, and a notes box; ticks and notes stay in that browser only. Rebuild it with `node tools/make-vet.js` after adding a lesson, level or card type.
- Check: `node tools/check.js [index.html] [rounds]` (default 1500). It loads the CORE block and recomputes every sig-fig count, rounding, math answer, instrument reading and prefix conversion with its own arithmetic, checks every trap's reason, the trailing-zero rule, the number display rule and the Skill Check.
- Art: see `ART-BRIEF.md`. The game runs without pictures (drawn logo, emoji badges).

## Versions
- v1.0.2 (2026-12-18): phone landscape: target + stage fill the short screen with Pause/Hint/Calculator in a column beside it, smaller HUD and cards, notch-safe side padding (viewport-fit=cover + env(safe-area-inset-*)), dvh; the stage re-measures on resize/rotation (visualViewport too) and the round keeps going, scrolled back to the target; Start keeps the target and the buttons on screen (iPad landscape).
- v1.0.1 (2026-12-18): vet.html checklist, `?try=` card-type links, deep links scroll to the game.
- v1.0 (2026-12-16): first release.
