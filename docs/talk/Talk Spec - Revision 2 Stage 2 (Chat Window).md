# Talk Spec – Revision 2 · Stage 2: Chat window instead of the compare view

Back to [[Talk Spec - Revision 1 (Morph)]] · [[Talk Spec - Revision 2 Stage 1 (Prompt Evolution)]] · [[Talk Spec - Revision 2 Stage 3 (Blind Spot Context)]] · [[Presentation Script FINAL]]

> **For Claude Code.** Stage 2 of 4. Start **only after Stage 3 is committed**, on a new branch from that commit, in the same folder. This stage **only** changes the part between the demo and the three promise cards. Everything from Revision 1 stays (flat, morph, one easing curve, transform/opacity only, 60 fps, content file with DRAFT texts, presenter view, PDF export). **What** we want, the how is up to you.

## 1. Problem (Aaron, 04.12.2026)

At _"couldn't I just ask an AI?"_, the talk shows a side-by-side compare view (baseline sheet vs. coach sheet). The comparison is not needed there. What we want is the **feeling of a normal chat**: the audience recognises the situation every student knows, sees the answer appear live, and then sees what went wrong.

## 2. New idea: a chat window, answered live

- A clean **chat window** in the style of a normal AI chat app (message list, input field at the bottom, send button). Flat and straight like the rest of the talk.
- **Which model:** the run is **B-S2**, our logged baseline run with **Claude Haiku** (the same small model the coach runs on). The window header says so (label from the content file, DRAFT). **No logos or brand marks** of any provider; the model name as text is enough.
- The input field already contains the baseline prompt with Luca's notes. On Darvin's click (Enter on the clicker), the message is sent and **the answer streams in like a live response**: word by word, with automatic scrolling.
- This is a **replay** of the logged run: fully offline, deterministic, the answer is the verbatim B-S2 output. No live API call.

## 3. Beats and morph chain (replaces "Demo → Compare" and "Compare → Promises" of Revision 1)

| #   | Beat                       | From → to                  | What happens                                                                                                                                                                                                              | Cue (script)                                                |
| --- | -------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| C0  | Chat window                | **App notes → chat input** | The demo app shrinks back; Luca's notes (the same object as the notes field) move into the input field of the chat window, the window grows around them. The prompt line sits above the notes in the input field          | Aaron: "… couldn't I just ask …?"                           |
| C1  | **Send + stream**          | Input → message            | On click: the input text moves up as the user's message bubble; the answer streams in below (about 6–8 s in total, speed configurable in the content file). A second click during streaming shows the full answer at once | Darvin: "You could. Let's check …"                          |
| C2  | **Three topics**           | Scroll + markers           | The window scrolls calmly to section _"4. Talk through topic options"_. The three invented topic lines get a red marker, one after the other (small stagger). Hold                                                        | Darvin: "… And it just picked three thesis topics for you." |
| C3  | **Topics → promise cards** | 3 red lines → 3 cards      | As in Revision 1: the three marked lines lift out and become the three promise cards (one per beat); the chat window fades back                                                                                           | Aaron: "It doesn't fail by being useless …"                 |

The **compare view (two sheets side by side) is removed** from the talk. Remove its code and content keys if nothing else uses them.

## 4. Content (verbatim)

Load from the files, don't retype. Report any mismatch instead of fixing it silently.

- **Prompt in the input field:** `docs/prompts/baseline.md`, with `[notes]` replaced by Luca's S2 notes exactly as used in the run.
- **Notes and answer:** run file `03 Tests/Wave 1/B-S2.md` in the vault (`C:\Brain\Studium\1. Semester\Prompt Engineering\Final Project\03 Tests\Wave 1\B-S2.md`; also `data-source/baseline/B-S2.md` in the repo). Section _"Step 2 – Output"_ is the answer. Render its markdown (headings, bold, bullets, italics) like a chat app does.
- **The three markers (C2)** go on the three italic topic questions under _"4. Talk through topic options"_:
  1. _"Can an interactive web dashboard make a public dataset easier for non-experts to explore, and how would you measure that?"_
  2. _"How accurate are simple forecasting models for delivery or transport times using open data?"_
  3. _"Which visualization approaches work best for logistics performance monitoring?"_
- Window header label, any caption: content file, **DRAFT** (no AI-written slide text).

## 5. Quality

- **Streaming must be smooth:** no layout jumps, no stutter at 1920×1080. Reveal text in chunks without re-laying out the whole message each frame; scrolling via transform. Measure C1 and C2 with the fps script like the other transitions.
- **Readable at 1280×720:** chat text at least 18 px; at C2 the three marked lines must be fully visible at once.
- **Reduced motion:** the full answer appears at once, markers without animation.
- **Robust on stage:** if Darvin clicks twice quickly, the talk must not skip C2; the second click only completes the stream.

## 6. Small fix carried over from Stage 1

The R2 test note on the slide reads _"Not just clarify nothing in more words."_ In the original test note (`03 Tests/Wave 1/R2-S2.md`) the sentence continues: _"… Not just clarify nothing in more words doesent really help i think."_ Show it as a verbatim excerpt with ellipses: **"…Not just clarify nothing in more words…"** and update the verbatim test.

## 7. Acceptance criteria

- [ ] Compare view removed; chain is Demo → C0 → C1 → C2 → C3 → promise cards, all morphs
- [ ] Chat window: neutral style, no provider logos, header names the model (Claude Haiku) via the content file
- [ ] Input = baseline prompt + Luca's S2 notes, answer = B-S2 output, both verbatim (test checks it)
- [ ] Stream starts on click, second click completes it, C2 cannot be skipped by accident
- [ ] Three markers on exactly the three topic questions; they become the three promise cards
- [ ] 60 fps in C0–C3 including streaming; readable at 1280×720; reduced motion works
- [ ] Stage 1 test note shows the ellipsis version (section 6)
- [ ] Only the demo → promises part changed (diff check), content file only extended plus removal of the compare keys
- [ ] Report: verbatim check list + fps table, as for Stage 1
