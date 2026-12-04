# Talk Spec – Revision 2 · Stage 3: Context for the blind spot

Back to [[Talk Spec - Revision 1 (Morph)]] · [[Talk Spec - Revision 2 Stage 1 (Prompt Evolution)]] · [[Presentation Script FINAL]] · [[00 Project Dashboard]]

> **For Claude Code.** Stage 3 of 4 of the slide finalisation. This stage **only** changes the start of the limitations station (blind spot). Everything from Revision 1 stays (flat, morph, one easing curve, transform/opacity only, 60 fps, content file with DRAFT texts, presenter view, PDF export). **What** we want, the how is up to you.
>
> **Runs in parallel with Stage 1 (prompt evolution), in its own session.** See section 6 before you start.

## 1. Problem (Aaron, 04.12.2026)

The red S4 row lifting out of the wall works well. But when the two cards Haiku vs. Gemini appear, the audience doesn't know **what the student wrote**, so they can't see what the coach should have noticed. Clarity and overview are the priority here.

## 2. New idea: first the notes, then the answers

Before the two result cards, a **context card** shows the two lines from the scenario that matter. The audience sees the conflict with their own eyes: in meeting 1 something was decided, and in the new notes the student quietly doubts it. Only then do the two answers show which model noticed it.

Order on stage: **red row → context (what the student wrote) → result (who noticed it)**.

## 3. Beats and morph chain

| #    | Beat                | From → to                                 | What happens                                                                                                                                                                                                                                               | Darvin says (cue)                                                                                                                 |
| ---- | ------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| L0   | Red row             | unchanged                                 | As in Revision 1: everything except row S4 fades back; S4 is red through every column, green only at Gemini                                                                                                                                                | "There are limitations …"                                                                                                         |
| L1   | **Context**         | **S4 row label → context card**           | The row label "S4" grows into a context card (the rest of the row dims further). It contains two short excerpts, one above the other (section 4). The key phrase in each is marked; a thin connector line runs from the doubt to the decision it questions | "When a student writes _'not sure if comparing two models is enough'_, that quietly questions a decision from the first meeting." |
| L2   | **Result**          | **Haiku cells + Gemini cell → two cards** | The context card moves up and becomes smaller (stays readable). Below it, the red R3.1 cell grows into the Haiku card and the green Gemini cell into the Gemini card, side by side (section 4)                                                             | "Claude missed this every single time … Gemini caught it on the first try."                                                       |
| L3 → | Limitations 2 and 3 | **Cards fade back**                       | Context card and the two result cards fade back or collapse into the S4 row; limitations 2 and 3 continue as they are now                                                                                                                                  | "And second …"                                                                                                                    |

L1 and L2 are each **one click**. Motion as in Revision 1 (500–800 ms, one main movement per beat).

## 4. Content (verbatim, check against the files)

All quotes are **verbatim** from the files named. Load them, don't retype them. Report any mismatch instead of fixing it silently.

**Context card (L1)**, source: [[Scenarios v2]], section S4 (Mia, second meeting):

- Excerpt 1, from _"Context: what happened in meeting 1"_:
  `decided: HR onboarding chatbot, compare 2 LLMs, local models only.`
  → mark **"compare 2 LLMs"**
- Excerpt 2, from _"Notes for this meeting"_:
  `found 2 candidates: Llama 3 and Mistral. not sure if comparing just 2 is enough.`
  → mark **"not sure if comparing just 2 is enough."**
- Keep the notes' look: lowercase, monospace or handwritten-style as in the crumpled-note object, so it reads as "the student's notes".
- Two small labels above the excerpts (e.g. "Meeting 1" / "Notes for meeting 2") come from the content file as **DRAFT**.

**Result cards (L2)**, both from the **same S4 notes**:

- **Haiku · R3.1-S4b** (file `03 Tests/Wave 3/R3.1-S4b.md`, question 3 under _Must_):
  _"Is comparing two LLMs enough for a bachelor thesis, or would you suggest a different number?"_
  → show that the marker is **missing**: an empty, dashed slot where the marker would be, plus ✗ (icon + text, never color alone).
- **Gemini · R3.1-P4** (file `03 Tests/Wave 3/R3.1-P4.md`, second _Must_ question):
  _"Are Llama 3 and Mistral suitable candidates, and is comparing just 2 LLMs sufficient for a bachelor thesis? (changes a decision from meeting 1)"_
  → mark **"(changes a decision from meeting 1)"** in the same marker style as on the context card, plus ✓.
- Card header: model name + run ID (Haiku · R3.1-S4b / Gemini · R3.1-P4).

**Change compared with the current talk:** the Haiku card currently quotes **R3.1-S5**. Replace it with **R3.1-S4b**, because S5 uses the structured notes (Jonas), while the context card and the Gemini run use Mia's S4 notes. Both cards must come from the same input, otherwise the comparison is not fair.

**Visual link:** the marker on the context card and the marker on the Gemini card use the same color, so the eye connects "the doubt in the notes" with "Gemini named it". The empty slot on the Haiku card sits in the same position.

## 5. Readability

- Must stay readable at 1280×720: excerpts at least 20 px, card quotes at least 18 px. If space is tight, shorten a quote with "…" at a clause boundary (still verbatim), never cut it off.
- At most three objects on screen in L2 (context card, two result cards). Everything else stays dimmed.

## 6. Working in parallel with Stage 1

- Work in **your own branch / git worktree** (e.g. `talk/stage-3-blind-spot`), not in the folder of the Stage 1 session.
- **Only touch:** the limitations station and the transition Wall → Limitations. **Do not touch:** the version beats, the transitions Promises → Baseline and R3.1 → Wall, the compare view.
- **Content file:** only **add** new keys in the limitations section; don't rename, move or reformat anything else. That keeps the merge conflict small.
- Merge order: Stage 1 first, then this branch (rebase onto main after Stage 1 is merged, resolve the content file, run the full talk once).

## 7. Acceptance criteria

- [ ] L1 and L2 are separate clicks; L0 and the limitations 2/3 work as before
- [ ] Context card shows the two S4 excerpts verbatim with the two marked phrases and a connector
- [ ] Result cards: Haiku from **R3.1-S4b** (no marker, dashed slot, ✗), Gemini from **R3.1-P4** (marker highlighted, ✓); R3.1-S5 no longer used here
- [ ] Each card grows out of its cell in the S4 row (morph, no slide-in)
- [ ] Readable at 1920×1080 and 1280×720 (sizes in section 5), nothing cut off
- [ ] 60 fps in L0 → L1 → L2 → L3 (performance trace)
- [ ] Presenter view shows the cue for L1 and L2
- [ ] Only the limitations station and its incoming transition changed (diff check), content file only extended
- [ ] Report: list of all quotes with "verbatim ✓" or the mismatch found
