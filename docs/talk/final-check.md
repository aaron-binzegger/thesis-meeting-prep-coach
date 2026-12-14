# Talk final check (revision 2, stage 4)

Run on 2026-12-04 on the development machine (Windows 11, Edge 158), branch
`talk/stage-4-final`, production build. The peer test showed placeholder numbers then; the
real results (n = 9) are in since 2026-12-05, with the PDF and screenshots exported again.

> **After the talk:** the Mia demo beat was removed on 2026-12-06, so the rows with
> `demo-mia` below no longer apply. The speaking script, the speaker notes, the cue lines,
> the DRAFT list, `npm run talk:check` and the backup video were removed for the handoff.
> This report is kept as the record of the check.

## B1 checklist

| Check                              | Result                                                                                                                                      |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| fps over the whole talk            | 3 transitions below 55 fps here (single 150–480 ms raster stalls), see "Frame rate". No run on the presenter laptop is recorded             |
| Screenshots 1920×1080 and 1280×720 | `docs/talk/screens/` (31 beats + the demo sheet per size, after the re-export without the Mia beat). Aligned, nothing cut off               |
| Offline                            | Passed: the backup video recorder blocked every request outside localhost; none was made. Both fonts loaded, chat replay and QR codes shown |
| Reduced motion                     | Passed: every beat readable (export with `--motion=reduce`, cross-fades only)                                                               |
| Presenter view                     | Current and next beat, speaker, caption and timer in sync with the talk window                                                              |
| PDF backup                         | `docs/talk/talk.pdf`, one page per beat plus the demo sheet (32 pages)                                                                      |
| Verbatim test                      | Passes, see "Verbatim list"                                                                                                                 |

## Frame rate

`node scripts/talk-fps.mjs --headed --runs=5 --verbose`, 1920×1080, median of 5 walks. This
machine was not idle (Firefox, Zoom, Discord, Teams and Spotify were open), and it is not
known to be the presenter laptop.

| Transition                         | fps (median) | worst frame ms | per walk               |          |
| ---------------------------------- | ------------ | -------------- | ---------------------- | -------- |
| title → demo-luca                  | 39.1         | 337.4          | 2 / 42 / 39 / 37 / 40  | **SLOW** |
| demo-luca → demo-mia               | 56.3         | 18.8           | 55 / 56 / 56 / 56 / 54 | ok       |
| demo-mia → chat-input              | 56.3         | 18.7           | 56 / 56 / 56 / 57 / 56 | ok       |
| chat-input → chat-stream           | 55.1         | 36.4           | 56 / 30 / 55 / 32 / 56 | ok       |
| chat-stream (answer streaming)     | 56.4         | 19.0           | 56 / 57 / 53 / 56 / 56 | ok       |
| chat-stream → chat-topics          | 56.5         | 18.9           | 54 / 56 / 56 / 56 / 57 | ok       |
| chat-topics → promise-rules        | 56.4         | 18.6           | 41 / 57 / 56 / 56 / 57 | ok       |
| promise-rules → promise-decisions  | 56.5         | 18.8           | 36 / 57 / 57 / 57 / 56 | ok       |
| promise-decisions → promise-notes  | 56.3         | 19.0           | 45 / 57 / 28 / 57 / 56 | ok       |
| promise-notes → version-baseline   | 56.1         | 18.8           | 55 / 57 / 28 / 56 / 57 | ok       |
| version-baseline → version-r1      | 56.4         | 18.7           | 54 / 56 / 57 / 56 / 57 | ok       |
| version-r1 → version-r1-zoom       | 56.3         | 18.8           | 18 / 57 / 28 / 57 / 56 | ok       |
| version-r1-zoom → version-r2       | 28.2         | 370.1          | 53 / 26 / 28 / 57 / 20 | **SLOW** |
| version-r2 → version-r2-drop       | 35.0         | 426.4          | 33 / 37 / 35 / 56 / 33 | **SLOW** |
| version-r2-drop → version-r2-rules | 56.3         | 18.8           | 56 / 56 / 56 / 57 / 56 | ok       |
| version-r2-rules → version-r2-note | 56.2         | 18.7           | 56 / 56 / 56 / 56 / 56 | ok       |
| version-r2-note → version-r3       | 56.7         | 18.5           | 56 / 57 / 57 / 57 / 57 | ok       |
| version-r3 → version-r3-zoom       | 56.4         | 18.7           | 56 / 56 / 56 / 57 / 56 | ok       |
| version-r3-zoom → version-r31      | 56.3         | 18.7           | 51 / 56 / 57 / 56 / 56 | ok       |
| version-r31 → version-r31-zoom     | 56.4         | 18.9           | 27 / 56 / 56 / 57 / 57 | ok       |
| version-r31-zoom → wall-turn       | 56.6         | 18.8           | 50 / 55 / 57 / 57 / 57 | ok       |
| wall-turn → wall-flip              | 56.4         | 18.9           | 56 / 56 / 57 / 57 / 56 | ok       |
| wall-flip → wall-x2                | 56.5         | 18.8           | 55 / 55 / 57 / 56 / 57 | ok       |
| wall-x2 → wall-peer                | 56.5         | 18.7           | 55 / 56 / 57 / 57 / 57 | ok       |
| wall-peer → limit-row              | 56.5         | 18.7           | 56 / 57 / 57 / 57 / 56 | ok       |
| limit-row → limit-context          | 56.5         | 18.8           | 56 / 56 / 57 / 57 / 57 | ok       |
| limit-context → limit-blind-spot   | 56.4         | 18.6           | 57 / 56 / 55 / 56 / 57 | ok       |
| limit-blind-spot → limit-number    | 56.3         | 18.9           | 56 / 56 / 56 / 56 / 56 | ok       |
| limit-number → limit-scope         | 56.5         | 18.7           | 57 / 56 / 57 / 57 / 56 | ok       |
| limit-scope → ending-note          | 56.4         | 18.8           | 56 / 56 / 56 / 56 / 57 | ok       |
| ending-note → ending-unfold        | 56.4         | 18.5           | 56 / 56 / 57 / 56 / 57 | ok       |
| ending-unfold → ending-close       | 56.5         | 18.6           | 56 / 56 / 56 / 57 / 57 | ok       |

Headless (no GPU), 3 walks, for comparison: R1 → R1-zoom and R1-zoom → R2 were SLOW (29 fps),
everything else 56–57 fps.

**What the stalls are.** The frames are steady at about 18 ms; each slow transition has
**one** frame of 150–480 ms. A Chrome trace shows it is GPU raster
(`RasterDecoderImpl::DoRasterCHROMIUM`), not script or layout:

- **title → demo-luca** (every walk, about 440 ms): the live app is painted for the first
  time when it grows out of the note (the demo restarts fresh on every return to the title).
- **R1-zoom → R2** (4 of 5 walks, 150–480 ms): the first raster of the R2 prompt sheet. The
  sheet is laid out at its zoomed size (40 px text) and scaled down, so its View Transition
  snapshot is several megapixels of text. The same stall shows up in other version
  changes when the page is opened directly on that beat.
- **R2 → R2-drop** (4 of 5 walks): only in the fps walk, which clicks 250 ms after the
  last morph. With 1.5 s on R2 (as on stage) there is no stall: it is R2's raster from
  the click before.

Tried and reverted (no clear effect): removing the fact sheet's morph name, removing the
fact sheet, a glyph warm-up for the prompt font. A real fix means changing the stage 1
design (for example a smaller laid-out font for the full views, or pre-rendering each
version's sheet), so it was left as it is.

## Verbatim list

Every quote on stage is checked by a test (`npm run test`):

| Quote                                                                  | Source                         | Test                                                           |
| ---------------------------------------------------------------------- | ------------------------------ | -------------------------------------------------------------- |
| 5 prompts (baseline, R1, R2, R3, R3.1), full text                      | `docs/prompts/*.md`            | talk-data.test: "shows all five prompts verbatim"              |
| 4 zoom passages (R1 role/format, R2 rules 1–2, R3 step 3, R3.1 rule 7) | prompt files                   | talk-data.test: "zooms onto a verbatim passage"                |
| Baseline prompt line                                                   | prompt file                    | talk-data.test: "shows the baseline prompt the spec quotes"    |
| Chat input: baseline prompt + Luca's notes                             | `data-source/baseline/B-S2.md` | ChatScene.test: "puts the baseline prompt with the notes …"    |
| Chat answer, whole                                                     | B-S2.md                        | ChatScene.test: "answers with the B-S2 output, unchanged"      |
| 3 invented topics                                                      | B-S2.md, scenario S2           | talk-data.test + ChatScene.test                                |
| Baseline snippets (B-S3, 2 quotes), R1-S1, R2-S2, R3-S2                | spec appendix B                | talk-data.test: snippets are verbatim                          |
| R2 test note excerpt                                                   | Aaron's test note              | talk-data.test: "shows the R2 test note as a verbatim excerpt" |
| X2 snippet                                                             | appendix B                     | talk-data.test                                                 |
| Blind spot: Haiku (R3.1-S4b), Gemini (R3.1-P4)                         | data-source, appendix B        | talk-data.test                                                 |
| Context card: 2 lines of Mia's S4 notes                                | `src/data/scenarios.json`      | talk-data.test + Scene.test                                    |
| 39 runs, results, reasons, wall cells, totals                          | appendix A, revision 1 §6      | talk-data.test                                                 |
| Crumpled note / demo notes = Luca's notes                              | scenario S2                    | ChatScene.test (same notes)                                    |
| Thread sheet R3.1-S2 (ending)                                          | `data-source/coach/R3.1-S2.md` | talk-data.test + src/data tests                                |
