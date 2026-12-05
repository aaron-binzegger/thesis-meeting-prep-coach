# Talk Spec – Revision 2 · Stage 4: Peer test result + final check

Back to [[Talk Spec - Revision 1 (Morph)]] · [[Survey Spec - Peer Test App]] · [[Presentation Script FINAL]] · [[00 Project Dashboard]]

> **For Claude Code.** Stage 4 of 4. Start **only after Stage 2 and Stage 3 are merged into `feat/talk-mode`**, in the main folder, on a new branch `talk/stage-4-final`. Part A can use placeholder numbers; Part B is the final acceptance of the whole talk. **What** we want, the how is up to you.

## Part A · Peer test beat

### A1. What it must say

One idea, one number (HSLU: don't show every result). The beat answers Darvin's line: _"we asked classmates to compare both sheets blind …"_. The baseline sheet in the survey is **B-S2**, the same answer the audience saw streaming in the chat window. That link is worth making visible.

### A2. Layout and morph

| #   | Beat                                          | From → to                       | What happens                                                                                                                                                                                                                                 |
| --- | --------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1  | **Choice**                                    | X2 snippet card → bar           | As in Revision 1, the X2 card shrinks and becomes a single horizontal bar: share of participants who chose the **coach sheet**, the **plain AI sheet** or **neither** (Q3). Big number on the coach segment ("x of n"), **n always visible** |
| P2  | **Detail** (optional, switch in content file) | Bar stays, one line grows below | Exactly **one** supporting result, chosen by Aaron/Darvin after the data is in: either Q7 (most useful part), Q5 (which sheet decided for the student) or Q2 → Q4 (felt prepared before / after). Default: off                               |

- **Small sample honesty:** if n < 10, show counts ("4 of 6"), not percentages. No decimals.
- Segment colors: coach = the app's deep green, plain AI = neutral grey, neither = light outline. Icon or text label on every segment, never color alone.
- Readable at 1280×720 (number at least 40 px, labels at least 18 px).

### A3. Data

- All numbers live in one block `peerTest` in the talk data file: `n`, `coach`, `plainAi`, `neither`, plus the optional fields for P2 (`q7Top`, `q5`, `q2Mean`, `q4Mean`).
- Until the real numbers arrive, fill it with **clearly marked placeholders** (`PLACEHOLDER`) and show a small "placeholder" tag on the slide, so it can't go on stage by accident. A test fails the build if the tag is still visible with `--final`.
- Claude (chat) fills in the real numbers from the survey summary; only the data block changes.

## Part B · Final check of the whole talk

### B1. Run and report

- [ ] **Full walk-through** of all beats from title to QR codes; list every beat with its cue, in order, and compare it with [[Presentation Script FINAL]]. Report beats that exist in the talk but not in the script, and the other way round
- [ ] **fps:** the fps script over the whole talk, `--headed`, on the presentation laptop (Aaron runs it if it can't be done from here). Fix anything below 55 fps
- [ ] **Screenshots** of every beat at 1920×1080 and 1280×720 into `docs/talk/screens/`; check alignment, margins, nothing cut off
- [ ] **Offline:** the talk runs with the network switched off (fonts, data, chat replay, QR codes)
- [ ] **Reduced motion:** every beat still readable
- [ ] **Presenter view:** each beat shows its cue line; the click count per section matches the script
- [ ] **PDF backup:** export of all beats, one page per beat, into `docs/talk/`
- [ ] **Backup video:** a screen recording of the full click-through (no audio), as a fallback if the live demo fails
- [ ] **Verbatim test** covers every quote in the talk (prompts, runs, notes, test note) and passes

### B2. Slide text still in DRAFT

List **every content key that is still marked DRAFT**, grouped by section, as a checklist for Aaron and Darvin. They write these texts themselves (HSLU rule: no AI-written slide text). Do not write or polish them yourself.

### B3. Done when

- [ ] Part A shows the real numbers, no placeholder tag left
- [ ] All boxes in B1 checked, report with fps table + verbatim list
- [ ] DRAFT list (B2) delivered; after Aaron and Darvin have replaced the texts, the build passes with `--final`
- [ ] PR from `talk/stage-4-final` into `feat/talk-mode`, not merged
