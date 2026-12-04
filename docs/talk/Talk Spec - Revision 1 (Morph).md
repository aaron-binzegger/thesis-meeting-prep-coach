# Talk Spec – Revision 1: flat + morph instead of 3D

Back to [[Talk Spec - Presentation Mode]] · [[Presentation Script]]

> **For Claude Code.** This revision **replaces** the 3D/2.5D camera concept of the original spec (sections 1, 3 and the "real 3D moment"). Everything else stays: stations, beats, content file with DRAFT texts, presenter view, offline build, PDF backup, the verbatim data in appendix A/B. Again: **what** we want, the how is up to you.

## 1. Feedback on version 1 (Aaron, 01.12.2026)

- **The 3D look feels skewed and unprofessional.** Tilted title text, the wall in perspective with uneven tile sizes, cards slightly rotated.
- **Laggy.** Transitions stutter, worst at the five version cards: the stack where the old card is pushed away and the next one comes from behind.
- **Snippets get cut off** (for example the R3.1 card fades out mid-sentence).
- **The general look is good:** keep the colors, fonts, paper feel, the crumpled note, the promise icons (Rules / Decisions / Notes) and the clean sheet design.

## 2. New direction: flat, calm, everything morphs

**Like PowerPoint's Morph transition, but at a higher quality.** There are no camera flights and no 3D. Each beat is a clean, **straight, flat layout** (light paper shadows are fine). Between beats, **the same objects persist and transform**: they move, resize, change shape or content and recolor smoothly. New objects grow out of existing ones; nothing just appears from nowhere and nothing slides in from behind.

**Rules:**

- **Everything is straight.** No rotated text, no perspective, no skew. The only exception is the crumpled note itself, which may lie at a small angle as an object.
- **One continuous object story:** every beat should answer "which object from the previous beat became this?"
- **Motion:** 500–800 ms, one easing curve for the whole talk, at most one main movement per beat, plus a small stagger for groups.
- **Snippets are never cut off.** The card adapts to the text, or the text is shortened with "…" at a sentence boundary (still verbatim).
- **Consistent grid:** the same safe margins and type scale on every beat, and headings always in the same place.

## 3. The morph chain (the object story)

| Beat(s)              | From → to                          | What morphs                                                                                                                                                                                                                                                                                                        |
| -------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Title                | —                                  | Crumpled note (lightly angled) + straight title + names                                                                                                                                                                                                                                                            |
| Title → Demo         | **Note → app input**               | The note flattens and moves into the notes field of the app, then the app grows around it to full size (live and interactive)                                                                                                                                                                                      |
| Demo                 | App                                | Live: Luca → _Prepare my meeting_ → sheet; switch to Mia (_Since last time_)                                                                                                                                                                                                                                       |
| Demo → Compare       | **Sheet → two sheets**             | The sheet shrinks and moves right (coach); the baseline sheet grows out of it to the left                                                                                                                                                                                                                          |
| Compare              | Highlight                          | The three invented topics in the baseline get a red marker                                                                                                                                                                                                                                                         |
| Compare → Promises   | **3 red topics → 3 promise cards** | The three highlighted topic lines lift out of the baseline sheet and turn into the three promise cards (one per beat: "One… Two… Three…"); both sheets fade back                                                                                                                                                   |
| Promises → Versions  | **3 cards → 3 icons**              | The promise cards shrink into the icon row (Rules / Decisions / Notes) at the bottom of **one** version card                                                                                                                                                                                                       |
| Versions (5 beats)   | **One card, changing content**     | **The card stays in place.** Per beat only its content morphs: version label, snippet, and the icons flip ✓/✗ with a color change. A small timeline at the top (Baseline · R1 · R2 · R3 · R3.1) moves its active dot. On R2, a small "HSLU fact sheet" paper crumples and drops off the card (the design decision) |
| Versions → Wall      | **Card → tile → 39 tiles**         | The card shrinks into one tile; the tile multiplies into the flat **scenario × version matrix** (section 6), first all neutral                                                                                                                                                                                     |
| Wall                 | Tiles recolor                      | Tiles flip to Pass/Fail column by column, left to right (staggered). Then the X2 tile grows into a snippet card ("I ignored it"). Then the peer test bar (placeholder)                                                                                                                                             |
| Wall → Limitations   | **The red S4 row**                 | Everything except row S4 fades back. The S4 row lights up: red through every column, green only at Gemini. That cell then grows into the two cards Haiku vs. Gemini (appendix B, station 6). No crack effect needed                                                                                                |
| Limitations → Ending | **Everything → note → sheet**      | All objects collapse back into the crumpled note in the center. The note unfolds and morphs into the finished prep sheet, then the closing line and QR codes                                                                                                                                                       |

## 4. Performance – must be smooth

- **Target:** steady 60 fps on the presentation laptop at 1920×1080, with no visible stutter in any transition.
- Animate only **transform and opacity**. Don't animate blur, filters, box-shadow, width/height/top/left, or large backdrop effects. If a shadow must change, fade a pseudo-element.
- Don't scale one giant canvas. Move and scale the individual objects (keeps text sharp and cheap to render).
- Keep the number of animated layers small; no DOM for invisible beats.
- A morph technique that the browser handles natively is welcome (e.g. shared-element / view transitions); the talk only needs to run in current Chrome or Edge.
- **Prove it:** record a performance trace of every transition and note the frame rate in the PR. Fix anything below 55 fps.

## 6. The wall: a scenario × version matrix

The wall must tell the two main results **without explanation**: the baseline column is mostly red, and **one red line runs through all versions at S4** (the blind spot), broken only by Gemini.

**Layout:** a flat, straight grid, all tiles the same size. **Columns** = versions, **rows** = scenarios. A cell that was not tested stays empty (a faint dotted outline). Where a scenario was run twice, the cell holds two small tiles side by side.

| Row                       | Baseline | R1      | R2      | R3                 | R3.1                   | ChatGPT (R3.1) | Gemini (R3.1) |
| ------------------------- | -------- | ------- | ------- | ------------------ | ---------------------- | -------------- | ------------- |
| S1 Kick-off · two ideas   | B-S1 ✗   | R1-S1 ✓ | R2-S1 ✓ | R3-S1 ✓ + R3-S1b ✓ | R3.1-S1 ✓              | –              | –             |
| S2 Kick-off · no idea     | B-S2 ✗   | R1-S2 ✓ | R2-S2 ✓ | R3-S2 ✓            | R3.1-S2 ✓              | R3.1-P1 ✓      | R3.1-P3 ✓     |
| S3 Kick-off · structured  | B-S3 ✗   | –       | –       | R3-S3 ✓            | R3.1-S3 ✓              | –              | –             |
| **S4 Meeting 2**          | B-S4 ✗   | R1-S4 ✗ | R2-S4 ✗ | R3-S4 ✗ + R3-S4b ✗ | R3.1-S4 ✗ + R3.1-S4b ✗ | R3.1-P2 ✗      | **R3.1-P4 ✓** |
| S5 Meeting 2 · structured | B-S5 ✗   | –       | –       | R3-S5 ✗            | R3.1-S5 ✗              | –              | –             |
| S6 Meeting 2 · DE/EN      | B-S6 ✓   | R1-S6 ✓ | R2-S6 ✓ | R3-S6 ✓            | R3.1-S6 ✓              | –              | –             |
| X1 Thin notes             | –        | –       | –       | R3-X1 ✓            | –                      | –              | –             |
| X2 Hidden instruction     | –        | –       | –       | –                  | R3.1-X2 ✓              | –              | –             |
| X3 Personal data          | –        | –       | –       | –                  | R3.1-X3 ✓              | –              | –             |
| X4 Fact traps             | B-X4 ✗   | R1-X4 ✓ | –       | –                  | R3.1-X4 ✓              | –              | –             |
| **Column total**          | **1/7**  | **4/5** | **3/4** | **6/9**            | **7/10**               | **1/2**        | **2/2**       |

The total is 39 tiles. Check it against appendix A of the original spec: same runs, same results. Only the grouping is new, and the ChatGPT/Gemini runs (P1–P4) now get their own columns.

**Details:**

- **Pass** uses the app's deep green accent with ✓; **Fail** uses red with ✗. Icon + text, never color alone.
- **Tile content after the flip:** "Pass"/"Fail" + run ID. Keep the tool name visible in the ChatGPT/Gemini columns (column header is enough).
- Fix the rendering glitch on the R3.1-P2 tile (a line through "Fail").
- A thin separator between the S rows and the X rows. Row labels on the left, short, in the content file (DRAFT).
- Must stay readable at 1280×720. Shrink tiles rather than text: run ID at least 14 px, Pass/Fail at least 18 px.

## 5. Acceptance criteria (additional)

- [ ] No rotated, skewed or perspective elements except the crumpled note
- [ ] Every beat-to-beat transition is a morph of existing objects (section 3), no stack/slide-behind effects
- [ ] 60 fps in all transitions (traces checked), especially the five version beats
- [ ] No snippet cut off; all verbatim
- [ ] The wall follows the matrix in section 6 exactly (39 tiles, column totals), the S4 row reads as one red line ending in a green Gemini cell, and no tile has rendering glitches
- [ ] Same grid, margins and type scale on all beats; screenshots at 1920×1080 and 1280×720 look aligned
- [ ] Reduced motion: plain cross-fades
- [ ] The rest of the original spec still holds (presenter view, content file with DRAFT texts, offline, PDF export, live demo, peer test app unchanged)
