# Talk Spec – Revision 2 · Stage 1: Prompt evolution

Back to [[Talk Spec - Revision 1 (Morph)]] · [[Presentation Script FINAL]] · [[00 Project Dashboard]]

> **For Claude Code.** Stage 1 of 4 of the slide finalisation. This stage **only** changes the prompt-design part (station "Versions", 5 beats: Baseline · R1 · R2 · R3 · R3.1) and its two neighbouring transitions. Everything else from Revision 1 stays as it is (flat, morph, one easing curve, transform/opacity only, 60 fps, content file with DRAFT texts, presenter view, PDF export). Again: **what** we want, the how is up to you.
>
> Later stages, **not part of this one**: 2 = chat window instead of the compare view · 3 = scenario context for the Haiku blind spot · 4 = peer test result + final acceptance.

## 1. Problem (Aaron, 04.12.2026)

- The version card shows a label and a few keywords per version. That says little, and **the whole talk never shows a single prompt**, even though prompt/workflow design is a required part of the presentation (20 % of the grade).
- The **HSLU fact sheet animation** on R2 runs so fast that nobody notices it.

## 2. New idea: the real prompt is the object

The version card becomes a **prompt sheet**: the real prompt text of each version, verbatim from `docs/prompts/*.md` (baseline.md, r1-structure.md, r2-guardrails.md, r3.md, r3.1-final.md).

- **The baseline is readable in full.** It is only three lines.
- **From R1 on, the prompt is shown in full but not meant to be read.** The audience sees its size and shape (the prompt grows from version to version). Then, per click, the view **zooms into the passage Aaron is talking about** (section 4). Then it zooms back out to the full prompt before the next version.
- **What is new compared with the previous version gets a subtle highlight** (light marker background, computed automatically as a line diff against the previous prompt). In the zoomed-out view, this shows at a glance where each version changed.
- **The promise icon row stays** below the prompt sheet (Rules / Decisions / Notes, ✓/✗ as before), so the thread from the three promises continues.
- **The timeline stays** on top (Baseline · R1 · R2 · R3 · R3.1) with its active dot.

## 3. Morph chain (changes only)

| Beat                     | From → to                            | What morphs                                                                                                                                                        |
| ------------------------ | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Promises → Baseline      | **3 cards → 3 icons + prompt sheet** | As in Revision 1, except the version card is now the prompt sheet. The baseline prompt is readable, with the two output quotes next to it (section 4)              |
| Baseline → R1 → … → R3.1 | **One sheet, content changes**       | The sheet stays in place and its text morphs to the next version (it grows longer). Per version: full view → zoom(s) → back to full view. Icons flip ✓/✗ as before |
| R2                       | **Fact sheet, by click**             | See section 5                                                                                                                                                      |
| R3.1 → Wall              | **Sheet → tile → 39 tiles**          | As in Revision 1: the prompt sheet shrinks into one tile                                                                                                           |

**Zoom technique:** a calm camera move on the prompt sheet (scale + translate of the sheet object, the same easing curve, about 700 ms). The text must stay **sharp** when zoomed in: render it at its zoomed size and scale it _down_ for the full view, not the other way round. Outside the zoomed passage, the rest of the prompt dims slightly (opacity), so the eye finds the passage at once. Optionally, a thin outline frames the passage.

## 4. Beats and zoom targets (please verify verbatim)

One row = one click. The passages are quoted from the prompt files in `docs/prompts/`; **check that each one is verbatim** and report any mismatch instead of fixing it silently. Aaron's spoken line is from [[Presentation Script FINAL]], section 4.

| #   | Version  | View / zoom on                                                                                                                                                                                                                                                                                                                                            | Aaron says (cue)                                                           |
| --- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1   | Baseline | Full prompt, readable: _"I have a 30-minute meeting with my thesis supervisor. Make a meeting plan from these notes: [notes]"_ + two output quotes from **B-S3** (verbatim from appendix B of [[Talk Spec - Presentation Mode]]): _"…12 credits is about 300–360 hours."_ and _"My suggestion: pitch Option A …"_. Icons: Rules ✗ · Decisions ✗ · Notes ✓ | "The baseline broke two promises right away …"                             |
| 2   | R1       | Full prompt (new lines highlighted)                                                                                                                                                                                                                                                                                                                       | "Version one added structure …"                                            |
| 3   | R1       | Zoom: `ROLE` + `FORMAT` item 2: _"Questions for the supervisor: at most 6, ranked Must / Should / If time. After each, add "From your notes: ..." in a few words."_                                                                                                                                                                                       | "… a role, a fixed format, six ranked questions, each linked to the notes" |
| 4   | R2       | Full prompt; the fact sheet lies next to it (section 5)                                                                                                                                                                                                                                                                                                   | "Version two was our biggest design decision."                             |
| 5   | R2       | **Click:** fact sheet crumples and drops off (section 5)                                                                                                                                                                                                                                                                                                  | "We threw out the HSLU fact sheet …"                                       |
| 6   | R2       | Zoom: `RULES` 1 (_"Never state rules, dates, deadlines, … Put every such question under "Verify first" and say where to check …"_) and 2 (_"Never choose or change the topic, research question, method or scope …"_)                                                                                                                                     | "Now the coach never states a rule. It tells you where to check …"         |
| 7   | R2       | Zoom out to full view + Aaron's test note as a small handwritten-style note next to the sheet, **verbatim from the test log** (R2-S2): _"Not just clarify nothing in more words."_                                                                                                                                                                        | "I wrote in my test notes: …"                                              |
| 8   | R3       | Full prompt (it grows clearly: STEP 1–3)                                                                                                                                                                                                                                                                                                                  | "So version three became meeting-aware …"                                  |
| 9   | R3       | Zoom: STEP 3, the two blocks _"Kick-off without a topic idea: … Add the block "What I bring" …"_ and _"Second meeting: start with the block "Since last time" …"_                                                                                                                                                                                         | "_What I bring_ … _Since last time_ …"                                     |
| 10  | R3.1     | Full prompt (few highlights: the changes are small)                                                                                                                                                                                                                                                                                                       | "Version three point one fixed the side effects …"                         |
| 11  | R3.1     | Zoom: rule 7, _"… Otherwise write no warning or privacy note at all."_                                                                                                                                                                                                                                                                                    | "… like unnecessary warnings. That's the version you just saw."            |

**Timing:** this part has about 1:25. With 11 clicks, every transition must be quick and calm; no beat may need waiting for an animation. If it feels crowded in the rehearsal, beats 2, 8 and 10 can be merged with the following zoom (full view held only briefly before the automatic zoom). Make this a switch in the content file so we can decide after the rehearsal.

**Note for Aaron:** the test log says _"Not just clarify nothing in more words."_, the script says _"It just says nothing in more words."_ The slide shows the verbatim test note; you say your sentence. If you prefer the quote to match exactly, adapt your line.

## 5. HSLU fact sheet on R2 (click instead of automatic)

- On beat 4 the small "HSLU fact sheet" paper lies **visibly and calmly** next to the prompt sheet (enough time for the audience to see it, no automatic exit).
- **Only on the click (beat 5)** does it crumple and drop off, noticeably slower than now (about 900–1,200 ms, still transform/opacity only).
- Label on the paper: from the content file (DRAFT).

## 6. Content and text rules

- Prompt text and quotes: **verbatim**, loaded from `docs/prompts/*.md` and the run files, not retyped.
- All other labels (version names, the fact sheet label, any caption) go into the content file as **DRAFT**. No AI-written slide text (HSLU rule); Aaron and Darvin write it.
- Monospace font for the prompt text, in line with the paper look. The prompt sheet keeps the straight, flat paper style of Revision 1.

## 7. Acceptance criteria

- [ ] All five prompts are shown, verbatim from `docs/prompts/`; the baseline is fully readable at 1280×720
- [ ] Zoomed passages are sharp (no blurry upscaled text) and readable at 1280×720 (at least 18 px)
- [ ] New lines per version are highlighted correctly (line diff against the previous version)
- [ ] The 11 beats from section 4 are available as clicks; merge switch for beats 2/8/10 in the content file
- [ ] The fact sheet stays visible on beat 4 and only crumples on click (beat 5), slowly enough to notice
- [ ] Icon row and timeline remain; transitions Promises → Baseline and R3.1 → Wall still work as morphs
- [ ] 60 fps in all zoom transitions (performance trace, as in Revision 1)
- [ ] Presenter view shows the cue for each of the 11 beats
- [ ] Report: list of all quoted passages with a check mark "verbatim" or the mismatch found
