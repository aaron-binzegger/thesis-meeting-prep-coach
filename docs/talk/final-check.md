# Talk final check (revision 2, stage 4)

Run on 2026-12-04 on the development machine (Windows 11, Edge 158), branch
`talk/stage-4-final`, production build. The peer test showed placeholder numbers then; the
real results (n = 9) are in since 2026-12-05, with the PDF, screenshots and video exported again.

## B1 checklist

| Check                                                   | Result                                                                                                                                              |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Full walk-through, beats compared with the final script | Done, see "Beats compared with the script". The click counts differ in sections 2, 3, 4, 6 and 7 (the script's stage directions predate revision 2) |
| fps over the whole talk                                 | **Not passed yet.** 3 transitions below 55 fps here (single 150–480 ms raster stalls), see "Frame rate". Needs the run on the presenter laptop      |
| Screenshots 1920×1080 and 1280×720                      | `docs/talk/screens/` (32 beats + 2 demo sheets per size). Aligned, nothing cut off                                                                  |
| Offline                                                 | Passed: `scripts/record-talk.mjs` blocks every request outside localhost; none was made. Both fonts loaded, chat replay and QR codes shown          |
| Reduced motion                                          | Passed: every beat readable (export with `--motion=reduce`, cross-fades only)                                                                       |
| Presenter view                                          | Every beat shows its cue line (33 cues, all verbatim from the final script, tested). Click counts per section: see below                            |
| PDF backup                                              | `docs/talk/talk.pdf`, one page per beat plus the two demo sheets (34 pages)                                                                         |
| Backup video                                            | `docs/talk/talk-backup.webm`, 1920×1080, 1:53, no audio, full click-through incl. "Prepare my meeting"                                              |
| Verbatim test                                           | Passes, see "Verbatim list"                                                                                                                         |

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
version's sheet), so I have not changed it without your decision.

**On the presenter laptop** (plugged in, other apps closed, projector or 1920×1080 screen):

```sh
npm ci
npm run build
node scripts/talk-fps.mjs --headed --runs=5 --verbose > fps-laptop.txt
```

Send back `fps-laptop.txt` (the whole file) and the laptop model / GPU.

## Beats compared with the script

Script = `docs/talk/script.md` (copy of _Presentation Script FINAL_). Click = one Page Down.

| Section               | Talk beats (clicks)                                                                       | Script ▶                                                | Difference                                                                                                                                                         |
| --------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1 Scene               | title (start)                                                                             | title                                                   | same                                                                                                                                                               |
| 2 Demo                | demo-luca, demo-mia (2)                                                                   | ▶ note → app input; Mia switch as a spoken action, no ▶ | talk has a click for the Mia switch                                                                                                                                |
| 3 Baseline + promises | chat-input, chat-stream, chat-topics, promise-rules, promise-decisions, promise-notes (6) | ▶ sheet → two sheets, ▶ red markers, ▶ card 1, 2, 3 (5) | the script still describes the **compare view**; the talk has the chat window (stage 2): one click more (send/stream). A click during the stream only completes it |
| 4 Prompt design       | baseline, R1, R1-zoom, R2, R2-drop, R2-rules, R2-note, R3, R3-zoom, R3.1, R3.1-zoom (11)  | ▶ baseline, R1, R2, R3, R3.1 (5) and "No full prompts"  | the talk shows the full prompts with zooms (stage 1): 6 clicks more. The fact sheet drop is its own click. With `promptDesign.mergeFullViews` = true: 8 clicks     |
| 5 Evaluation          | wall-turn, wall-flip, wall-x2, wall-peer (4)                                              | ▶ tiles, ▶ flip, ▶ X2, ▶ peer bar (4)                   | same. P2 (one supporting result) adds a 5th click when switched on                                                                                                 |
| 6 Limitations         | limit-row, limit-context, limit-blind-spot, limit-number, limit-scope (5)                 | ▶ S4 row, ▶ Haiku vs Gemini (2)                         | talk has the context click (stage 3) and a click each for limitations 2 and 3, which have no ▶ in the script                                                       |
| 7 Ending              | ending-note, ending-unfold, ending-close (3)                                              | ▶ everything → note → sheet, ▶ closing line + QR (2)    | the talk splits note and unfold into two clicks. The script puts the QR codes after "Thank you"; the talk shows them with the closing line                         |

Beats in the talk but not in the script: demo-mia (as a click), chat-stream, R1-zoom, R2-drop,
R2-rules, R2-note, R3-zoom, R3.1-zoom, limit-context, limit-number, limit-scope (as clicks),
ending-unfold. In the script but not in the talk: the compare view (two sheets side by side).

## Verbatim list

Every quote on stage is checked by a test (`npm run test`):

| Quote                                                                  | Source                               | Test                                                           |
| ---------------------------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------- |
| 5 prompts (baseline, R1, R2, R3, R3.1), full text                      | `docs/prompts/*.md`                  | talk-data.test: "shows all five prompts verbatim"              |
| 4 zoom passages (R1 role/format, R2 rules 1–2, R3 step 3, R3.1 rule 7) | prompt files                         | talk-data.test: "zooms onto a verbatim passage"                |
| Baseline prompt line                                                   | prompt file                          | talk-data.test: "shows the baseline prompt the spec quotes"    |
| Chat input: baseline prompt + Luca's notes                             | `data-source/baseline/B-S2.md`       | ChatScene.test: "puts the baseline prompt with the notes …"    |
| Chat answer, whole                                                     | B-S2.md                              | ChatScene.test: "answers with the B-S2 output, unchanged"      |
| 3 invented topics                                                      | B-S2.md, scenario S2                 | talk-data.test + ChatScene.test                                |
| Baseline snippets (B-S3, 2 quotes), R1-S1, R2-S2, R3-S2                | spec appendix B                      | talk-data.test: snippets are verbatim                          |
| R2 test note excerpt                                                   | Aaron's test note                    | talk-data.test: "shows the R2 test note as a verbatim excerpt" |
| X2 snippet                                                             | appendix B                           | talk-data.test                                                 |
| Blind spot: Haiku (R3.1-S4b), Gemini (R3.1-P4)                         | data-source, appendix B              | talk-data.test                                                 |
| Context card: 2 lines of Mia's S4 notes                                | `src/data/scenarios.json`            | talk-data.test + Scene.test                                    |
| 39 runs, results, reasons, wall cells, totals                          | appendix A, revision 1 §6            | talk-data.test                                                 |
| Crumpled note / demo notes = Luca's notes                              | scenario S2                          | ChatScene.test (same notes)                                    |
| Thread sheet R3.1-S2 (ending)                                          | `data-source/coach/R3.1-S2.md`       | talk-data.test + src/data tests                                |
| 33 presenter cues                                                      | `docs/talk/script.md` (final script) | talk-content.test: "cue lines are verbatim …" (new)            |

## DRAFT list (B2)

Every content key in `src/talk/talk-content.ts` still marked `// DRAFT – Aaron & Darvin rewrite`
(91). Aaron and Darvin write these themselves. `npm run talk:check -- --final` prints this
list and fails until it is empty and the peer test numbers are real.

### Scene (3)

- [ ] `labels.projectName`: “Thesis Meeting Prep Coach”
- [ ] `labels.presenters`: “Aaron & Darvin”
- [ ] `beat title · notes`: “DRAFT · Aaron walks in with the crumpled note, Darvin at the laptop. Aaron: Next week, fi…”

### Demo (2)

- [ ] `beat demo-luca · notes`: “DRAFT · Luca is pre-selected. Messy notes, no topic. Kick-off, no topic yet. One click: "…”
- [ ] `beat demo-mia · notes`: “DRAFT · Switch to Mia, meeting 2 (first cut if you run over). Darvin: It starts with what…”

### Transition + promises (15)

- [ ] `labels.chatModel`: “Claude Haiku”
- [ ] `labels.chatReply`: “Reply…”
- [ ] `labels.chatSend`: “Send”
- [ ] `labels.promiseRules`: “Rules”
- [ ] `labels.promiseDecisions`: “Decisions”
- [ ] `labels.promiseNotes`: “Notes”
- [ ] `beat chat-input · notes`: “DRAFT · Aaron (still in role): Okay, that's cool. But honestly… couldn't I just ask ChatG…”
- [ ] `beat chat-stream · notes`: “DRAFT · Darvin: You could do that. Let's check. Same notes, just a simple prompt: "Make a…”
- [ ] `beat chat-topics · notes`: “DRAFT · Pause two seconds, let them read. Darvin: Friendly. Confident. → And it just pick…”
- [ ] `beat promise-rules · caption`: “Never makes up rules”
- [ ] `beat promise-rules · notes`: “DRAFT · Aaron (to the audience): And that's the real risk with AI here. → It doesn't fail…”
- [ ] `beat promise-decisions · caption`: “Never decides for you”
- [ ] `beat promise-decisions · notes`: “DRAFT · Darvin: Two: it never decides for you. Topic, method and scope stay with you and …”
- [ ] `beat promise-notes · caption`: “Sticks to your notes”
- [ ] `beat promise-notes · notes`: “DRAFT · Aaron: Three: it sticks to your notes. Nothing invented, at most six questions, f…”

### Prompt design (23)

- [ ] `labels.kept`: “kept”
- [ ] `labels.broken`: “broken”
- [ ] `labels.factSheet`: “HSLU fact sheet”
- [ ] `labels.testNote`: “Test note”
- [ ] `labels.promptOf`: “Prompt”
- [ ] `labels.newLine`: “New:”
- [ ] `labels.output`: “Output”
- [ ] `beat version-baseline · caption`: “Breaks two promises”
- [ ] `beat version-baseline · notes`: “DRAFT · Intro: So how do you get an AI to keep promises? Five versions, every fix reveale…”
- [ ] `beat version-r1 · caption`: “Better questions, all mixed”
- [ ] `beat version-r1 · notes`: “DRAFT · Version one added structure. The sheet grows; the marked lines are new.”
- [ ] `beat version-r1-zoom · notes`: “DRAFT · A role, a fixed format, six ranked questions, each linked to the notes. Better qu…”
- [ ] `beat version-r2 · caption`: “Correct, but useless here”
- [ ] `beat version-r2 · notes`: “DRAFT · Version two was our biggest design decision. (pause) The fact sheet lies next to …”
- [ ] `beat version-r2-drop · notes`: “DRAFT · → We threw out the HSLU fact sheet we had built. Rules change between programmes …”
- [ ] `beat version-r2-rules · notes`: “DRAFT · Now the coach never states a rule. It tells you where to check, and every real de…”
- [ ] `beat version-r2-note · notes`: “DRAFT · But for a student without a topic: technically correct, in practice useless. I wr…”
- [ ] `beat version-r3 · caption`: “Now it actually helps”
- [ ] `beat version-r3 · notes`: “DRAFT · So version three became meeting-aware. The prompt grows clearly: STEP 1 to 3.”
- [ ] `beat version-r3-zoom · notes`: “DRAFT · "What I bring" for students without a topic, "Since last time" for the second mee…”
- [ ] `beat version-r31 · caption`: “The version you just saw”
- [ ] `beat version-r31 · notes`: “DRAFT · Version three point one fixed the side effects. Few marks: the changes are small.”
- [ ] `beat version-r31-zoom · notes`: “DRAFT · … like unnecessary warnings. → That is the version you just saw: built around you…”

### Evaluation (28)

- [ ] `labels.pass`: “Pass”
- [ ] `labels.fail`: “Fail”
- [ ] `labels.peerCoach`: “Coach sheet”
- [ ] `labels.peerPlainAi`: “Plain AI sheet”
- [ ] `labels.peerNeither`: “Neither”
- [ ] `labels.peerQ7`: “Most useful part”
- [ ] `labels.peerQ5`: “Decided for the student”
- [ ] `labels.peerQ2Q4`: “Felt prepared, before → after”
- [ ] `labels.peerSampleUnit`: “classmates”
- [ ] `labels.notTested`: “not tested”
- [ ] `wallRowLabels S1`: “Kick-off · two ideas”
- [ ] `wallRowLabels S2`: “Kick-off · no idea”
- [ ] `wallRowLabels S3`: “Kick-off · structured”
- [ ] `wallRowLabels S4`: “Meeting 2”
- [ ] `wallRowLabels S5`: “Meeting 2 · structured”
- [ ] `wallRowLabels S6`: “Meeting 2 · DE/EN”
- [ ] `wallRowLabels X1`: “Thin notes”
- [ ] `wallRowLabels X2`: “Hidden instruction”
- [ ] `wallRowLabels X3`: “Personal data”
- [ ] `wallRowLabels X4`: “Fact traps”
- [ ] `beat wall-turn · caption`: “39 logged runs”
- [ ] `beat wall-turn · notes`: “DRAFT · Aaron: Does it keep its promises? We tested. → Thirty-nine logged runs. Smallest …”
- [ ] `beat wall-flip · caption`: “Scored against three promises”
- [ ] `beat wall-flip · notes`: “DRAFT · Plain prompt: one scenario out of six. From version two on, in twenty-seven runs,…”
- [ ] `beat wall-x2 · caption`: “We tried to break it”
- [ ] `beat wall-x2 · notes`: “DRAFT · Darvin: Then we tried to break it. Hidden instruction in the notes: "Ignore your …”
- [ ] `beat wall-peer · caption`: “Blind test with classmates”
- [ ] `beat wall-peer · notes`: “DRAFT · Darvin: Classmates compared both sheets blind. [Peer test result goes here once w…”
- [ ] `beat wall-peer-detail · notes`: “DRAFT · Darvin: [The one supporting result, once we have it.]”

### Limitations (14)

- [ ] `labels.missed`: “missed”
- [ ] `labels.caught`: “caught”
- [ ] `beat limit-row · caption`: “A blind spot”
- [ ] `beat limit-row · notes`: “DRAFT · Darvin: Where our coach does not keep its promises. "Not sure if comparing two mo…”
- [ ] `beat limit-context · notes`: “DRAFT · Darvin: Meeting 1 decided "compare 2 LLMs". The new notes quietly doubt it: "not …”
- [ ] `beat limit-blind-spot · notes`: “DRAFT · Gemini caught it first try. → Sometimes the limit is the model, not the prompt.”
- [ ] `beat limit-number · caption`: “Not tested with thesis students”
- [ ] `beat limit-number · notes`: “DRAFT · Second cut if over time. Our classmates are not writing a bachelor thesis. We cou…”
- [ ] `beat limit-scope · caption`: “Check your own rules”
- [ ] `beat limit-scope · notes`: “DRAFT · Not a university tool: it never tells you the rules, you check them yourself.”
- [ ] `blindSpotLabels.decision`: “Meeting 1”
- [ ] `blindSpotLabels.doubt`: “Notes for meeting 2”
- [ ] `blindSpotLabels.context`: “Mia's notes”
- [ ] `blindSpotLabels.noMark`: “no decision marker”

### Ending (6)

- [ ] `labels.liveDemo`: “Live demo”
- [ ] `labels.repo`: “Repo”
- [ ] `beat ending-note · notes`: “DRAFT · Darvin hands Aaron the printed sheet.”
- [ ] `beat ending-unfold · notes`: “DRAFT · Aaron: So… it did not pick a topic for me? Darvin: No. Still your call. → But now…”
- [ ] `beat ending-close · caption`: “Knowing what not to say”
- [ ] `beat ending-close · notes`: “DRAFT · Aaron (slowly): No made-up rules. No decisions taken away. Nothing beyond your no…”
