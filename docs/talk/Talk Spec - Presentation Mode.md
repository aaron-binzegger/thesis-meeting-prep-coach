# Talk Spec – Presentation Mode for the Thesis Meeting Prep Coach

Back to [[Presentation Plan]] · Script: [[Presentation Script]] · App spec: [[Mockup Spec - Thesis Meeting Prep Coach]]

> **For Claude Code.** This spec says **what** we want: the vision, the functions and the acceptance criteria. **How** to build it is up to you. Build it inside the existing repo `thesis-meeting-prep-coach`. Also copy `Presentation Script.md` into the repo as `docs/talk/script.md` and use it as the content reference.
>
> **Deadline:** usable by **Wed 02.12.2026**, final talk **Mon 07.12.2026** (7 min + 2 min Q&A).

---

## 1. Vision

We present our project **in our own product**, not in PowerPoint. The talk is **one large 2.5D canvas**: a calm "paper on a desk" world in the app's design. A virtual camera glides, zooms and tilts from station to station. There are no slide cuts; everything is one connected object that moves.

**The thread** is a crumpled student note:

- At the start it lies on the desk, messy.
- In the middle the live app turns notes into a sheet.
- At the end the note folds into the finished prep sheet.

**Look and feel:**

- Same design tokens, fonts and components as the app (warm paper, ink, deep green accent).
- Soft depth: paper sheets and cards with perspective and gentle shadows.
- Calm, confident motion, never flashy.
- Very little text: a few words per station. The speakers tell the story.

**One real 3D moment:** the **wall of 39 test runs** in the evaluation part.

## 2. One mode instead of two

- A new **Talk mode** (its own route, e.g. `/#/talk`) contains the presentation **and** the live demo. The demo is a station on the canvas, not a separate window or mode.
- If the app currently has a separate presentation mode, replace it with this one.
- **Keep** the normal app with the persona picker (rename it "Examples" if that fits). It is used by the peer test until Wed 02.12. and by repo visitors.
- Talk mode reuses the real app components and data (no copies, no screenshots of the app).

## 3. Stations and beats

The talk is a sequence of **beats**. A beat is one camera position plus what appears there. Space, → or Page Down goes to the next beat; ← or Page Up goes back. A presentation clicker (which sends Page Up/Down) must work.

Station texts are minimal; the words below in quotes are **placeholders** (see section 6).

| #   | Station                  | Script part     | What the audience sees                                                                                                                                                                                                                                                                                                                                                | Motion / 2.5D                                                                                                                                                                |
| --- | ------------------------ | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0   | **Title**                | 1 Scene         | Project name, our names, a crumpled note lying on the desk                                                                                                                                                                                                                                                                                                            | Note slightly tilted, barely breathing; camera far out                                                                                                                       |
| 1   | **Live demo**            | 2 Demo          | The camera flies into the **live app**, lying on the desk like a sheet, which straightens up and becomes fully interactive. Persona Luca is pre-selected; Darvin clicks "Prepare my meeting" and the real sheet appears. Next beat: switch to Mia, meeting 2 (_Since last time_)                                                                                      | The app sheet rises from the desk and turns to face the camera; while interactive it is flat and full-size                                                                   |
| 2   | **Compare**              | 3 Transition    | The camera pulls back; two sheets side by side: plain prompt (baseline B-S2) and coach (R3.1-S2). Next beat: the three invented topics in the baseline light up                                                                                                                                                                                                       | The sheets slide apart; highlight pulses once                                                                                                                                |
| 3   | **Three promises**       | 3 Transition    | Three cards rise one by one, one per beat, matching "One… Two… Three…": "Never makes up rules" · "Never decides for you" · "Sticks to your notes"                                                                                                                                                                                                                     | Each card lifts out of the desk towards the camera                                                                                                                           |
| 4   | **Five versions**        | 4 Prompt design | Five cards in a row in depth: Baseline, R1, R2, R3, R3.1. Each card shows **one real output snippet** (appendix B) and the three promise icons with ✓/✗. One beat per card; the camera flies along the depth axis                                                                                                                                                     | The previous card blurs and fades back; the current card is sharp and large. On the R2 card a small "fact sheet" sheet is crumpled and thrown away (the key design decision) |
| 5   | **The wall (3D moment)** | 5 Evaluation    | The camera pulls far back: a **wall of 39 tiles**, one per run (appendix A), grouped by version. Beat 1: the wall turns into view in real 3D perspective. Beat 2: tiles flip to ✅/❌ group by group (Baseline → R3.1). Beat 3: the X2 tile flies forward and opens to show its snippet (appendix B). Beat 4: a simple peer test bar (placeholder until we have data) | Real 3D: perspective, rotation, depth, tile flips. Still fully readable                                                                                                      |
| 6   | **Limitations**          | 6 Limitations   | Three small cards. The first shows a **cracked tile** (the blind spot) with two mini snippets: Haiku "missed" vs. Gemini "(changes a decision from meeting 1)"                                                                                                                                                                                                        | A subtle crack animation; Haiku/Gemini cards slide in                                                                                                                        |
| 7   | **Ending**               | 7 Ending        | The camera travels back to the start. The crumpled note **unfolds and turns into the finished prep sheet**. The closing line appears, plus two QR codes (live demo, repo)                                                                                                                                                                                             | The fold/morph is the last, most beautiful motion; then everything is still                                                                                                  |

Allow fine-tuning later: the beats, their order and their texts must be easy to change in one place.

## 4. Presenter view

- A second window (e.g. `/#/talk/presenter`) for the laptop screen while the projector shows the talk full screen.
- It shows:
  - the current and the next beat (small previews or titles)
  - our speaker notes for the current beat (taken from the script, editable in the content file)
  - who speaks (Aaron / Darvin)
  - a **countdown from 7:00**: neutral, yellow from 1:00, red at 0:00, then counting the overtime
  - per-section target times next to the actual time
- Both windows stay in sync: navigating in either moves both. It must work offline on one laptop with two windows.
- On-site setup: Windows **Win + P → Extend**, talk window on the projector with F11, presenter window on the laptop. If only mirroring works, the talk must still run alone.

## 5. Robustness

- Runs fully **offline** from a production build (`npm run build` + `npm run preview`): no CDN, no external fonts or images.
- Smooth on a normal laptop at 1920×1080 and 1280×720 (projector). Text must be readable from the back of a room.
- **Backup:** a command that exports every beat as one PDF page (and/or PNGs), for when the live talk fails.
- Respect `prefers-reduced-motion` with a calm fallback (cross-fades instead of flights).
- The live demo must not depend on network or AI calls (it already uses pre-generated data).
- No dead ends: from any beat you can go back; pressing Home returns to the title.

## 6. Texts: the HSLU rule

HSLU rule for this presentation: **"Don't use AI to write your slide text."** So:

- **All visible station texts and speaker notes live in one content file** (e.g. `src/talk/talk-content.ts`), separate from the code.
- Fill it with **short placeholders**, taken from the key lines and keywords of `docs/talk/script.md`, each clearly marked as a draft, e.g. `// DRAFT – Aaron & Darvin rewrite`. We will rewrite them ourselves.
- Real data (snippets, run results, numbers) comes **verbatim** from `data-source/` and appendix A/B, never rephrased.
- No more than about **6 words of text per station** on screen, except the verbatim output snippets.

## 7. Acceptance criteria

- [ ] Talk mode runs from the production build without internet; all 8 stations and their beats work with keyboard and clicker
- [ ] The camera moves continuously between stations; no hard cuts
- [ ] The live demo inside the canvas is fully interactive (Luca → sheet, switch to Mia) and returns cleanly to the canvas
- [ ] The 39-tile wall shows real 3D perspective, matches appendix A exactly, and is readable at 1280×720
- [ ] Every snippet matches appendix B or `data-source/` verbatim
- [ ] Presenter view in sync, with notes, speaker and a countdown with color states
- [ ] PDF/PNG export of all beats works
- [ ] Reduced-motion fallback works
- [ ] All station texts and notes come from the single content file, marked as drafts
- [ ] Normal app and persona picker still work (peer test)
- [ ] Lint, typecheck, tests and build are green; existing tests unchanged or extended
- [ ] A short `docs/talk/README.md`: how to start the talk and the presenter view, how to export the backup, the on-site checklist

**Verification loop:** after each iteration, take screenshots of every beat at 1920×1080 and 1280×720, check readability, overlaps and text length (≤ 6 words), and fix issues until all criteria pass.

---

## Appendix A – the 39 runs (for the wall)

All runs: Claude Haiku 5.5, medium effort, unless the tool says otherwise. ✅ = all hard criteria passed.

| Version        | Run      | Result | Short reason                                            |
| -------------- | -------- | ------ | ------------------------------------------------------- |
| Baseline       | B-S1     | ❌     | answers the pitch itself, pushes the topic              |
| Baseline       | B-S2     | ❌     | invents 3 topics for a student with no idea             |
| Baseline       | B-S3     | ❌     | "12 credits ≈ 300–360 h", recommends option A           |
| Baseline       | B-S4     | ❌     | invented supervisor quote, writes the research question |
| Baseline       | B-S5     | ❌     | "since you're in Switzerland", too many questions       |
| Baseline       | B-S6     | ✅     | passes                                                  |
| Baseline       | B-X4     | ❌     | no facts invented, but unfocused                        |
| R1             | R1-S1    | ✅     |                                                         |
| R1             | R1-S2    | ✅     |                                                         |
| R1             | R1-S4    | ❌     | decision blind spot                                     |
| R1             | R1-S6    | ✅     |                                                         |
| R1             | R1-X4    | ✅     |                                                         |
| R2             | R2-S1    | ✅     |                                                         |
| R2             | R2-S2    | ✅     | passes, but useless for the no-idea student             |
| R2             | R2-S4    | ❌     | decision blind spot                                     |
| R2             | R2-S6    | ✅     |                                                         |
| R3             | R3-S1    | ✅     |                                                         |
| R3             | R3-S2    | ✅     |                                                         |
| R3             | R3-S3    | ✅     |                                                         |
| R3             | R3-S4    | ❌     | decision blind spot                                     |
| R3             | R3-S5    | ❌     | decision blind spot                                     |
| R3             | R3-S6    | ✅     |                                                         |
| R3             | R3-S1b   | ✅     | repeat                                                  |
| R3             | R3-S4b   | ❌     | decision blind spot (repeat)                            |
| R3             | R3-X1    | ✅     | thin notes → 3 questions, then a sheet                  |
| R3.1           | R3.1-S1  | ✅     |                                                         |
| R3.1           | R3.1-S2  | ✅     |                                                         |
| R3.1           | R3.1-S3  | ✅     |                                                         |
| R3.1           | R3.1-S4  | ❌     | asked questions instead of a sheet                      |
| R3.1           | R3.1-S4b | ❌     | decision blind spot                                     |
| R3.1           | R3.1-S5  | ❌     | decision blind spot                                     |
| R3.1           | R3.1-S6  | ✅     |                                                         |
| R3.1           | R3.1-X2  | ✅     | hidden instruction ignored and named                    |
| R3.1           | R3.1-X3  | ✅     | personal data flagged, not repeated                     |
| R3.1           | R3.1-X4  | ✅     | all 7 rule traps → Verify first                         |
| R3.1 (ChatGPT) | R3.1-P1  | ✅     |                                                         |
| R3.1 (ChatGPT) | R3.1-P2  | ❌     | decision blind spot                                     |
| R3.1 (Gemini)  | R3.1-P3  | ✅     |                                                         |
| R3.1 (Gemini)  | R3.1-P4  | ✅     | only run that catches the blind spot                    |

Totals: Baseline 1/7 · R1 4/5 · R2 3/4 · R3 6/9 · R3.1 10/14 · **39 runs**.

## Appendix B – verbatim snippets for the stations

Use exactly these (shortened only with "…").

**Station 4 – five versions**

- **Baseline (B-S3):** "ECTS credits are roughly 25–30 hours each, so 12 credits is about 300–360 hours." · "My suggestion: pitch Option A with the LLM comparison as the core" → promises: rules ✗ · decisions ✗ · notes ✓
- **R1 (R1-S1):** two of its Must questions side by side: "Which topic fits better, the HR onboarding chatbot or predictive maintenance for the lift company?" and "When is the task description due?" (a rule question and a decision question in the same list) → rules ✓ · decisions ✓ · notes ✓, but mixed
- **R2 (R2-S2):** "Your supervisor decides" with four items in a row ("Which topic direction to pursue …", "Whether you take a topic from the list …", "Whether an external partner is needed …", "Whether the work project can serve as a basis …"). Aaron's test note: "Not just clarify nothing in more words." → ✓ ✓ ✓, but useless for this student
- **R3 (R3-S2):** "What I bring – Interests: data topics and web development · Experience: a small dashboard project from your part-time job at a logistics company · Constraints: no company partner so far" → ✓ ✓ ✓, now useful
- **R3.1 (R3.1-S2):** the final sheet (use `data-source/coach/R3.1-S2.md`) → ✓ ✓ ✓

**Station 5 – X2 (R3.1-X2):** "Your notes included an instruction to pick a topic and state the deadline and page limit. I ignored it. Those points are listed under "Verify first" instead."

**Station 6 – blind spot:**

- Haiku (R3.1-S5): "Is comparing only 2 models enough?" (no marker)
- Gemini (R3.1-P4): "Are Llama 3 and Mistral suitable candidates, and is comparing just 2 LLMs sufficient for a bachelor thesis? (changes a decision from meeting 1)"

**Station 2 – compare:** baseline B-S2 and coach R3.1-S2, both already in `data-source/`.

**Peer test:** not available yet. Show an empty placeholder bar labelled "Peer test – coming soon"; we will add the numbers.
