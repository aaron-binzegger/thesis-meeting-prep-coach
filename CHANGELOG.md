# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-14

### Added

- Project setup: Vite, React 18, TypeScript (strict) and React Router (HashRouter).
- ESLint, Prettier, `.editorconfig` and `.gitattributes` for consistent code style.
- Vitest and Testing Library with a smoke test for the start page.
- CI workflow (lint, format check, typecheck, test, build) and GitHub Pages deploy workflow.
- Pull request template, MIT license, README skeleton and this changelog.
- Minimal start page that shows the app name.
- Design system "the ruled notebook": colour, type, spacing, radius and motion tokens in `tokens.css`, with self-hosted Newsreader and Atkinson Hyperlegible Next fonts.
- App shell with skip link, top navigation (collapsible on phones), Demo switch control and footer with the prototype note.
- UI components: Button and ButtonLink, Card, Sheet with margin notes, PriorityBadge (icon and label), text fields, ruled notes field, radio group, Callout and Highlight.
- A4 print stylesheet that hides navigation and actions.
- Dev-only `/styleguide` route with a sample prep sheet and every component.
- Page for unknown routes.
- Tests for colour contrast of all text tokens, priority badges, navigation behaviour and an axe-core accessibility check.
- Data model (`src/types/prep-sheet.ts`) with typed data access in `src/data/index.ts`.
- Placeholder data: four personas, scenarios S1–S6 and X4 with sheets, meeting types and prompt comparison, all marked `PLACEHOLDER`.
- Data validation test: every JSON file matches the types, at most 6 questions, agenda fits the minutes, and no institutional facts in sheets.
- Core flow: Welcome, Journey, Meeting 1 setup, Prep sheet, After the meeting, Meeting 2 setup and sheet, with in-memory session state (no browser storage).
- Prep sheet with agenda table and time bar, grouped questions with notes in the margin, Verify first, supervisor decisions, next step, copy as text and print to one A4 page.
- Example banner when typed notes are answered with a similar student's sheet, and a placeholder badge for placeholder data.
- Axe checks on every core-flow screen.
- Demo mode: persona panel (Mia, Luca, Sara, Jonas) that pre-fills every form, shareable `?persona=` links, and a "Compare with a plain AI prompt" switch.
- Compare view: plain AI output next to the coach sheet, with annotated differences, laid out for a 1280 px projector.
- "Also available" panels on the Journey, including the pre-submission example sheet (X4).
- How it works page: workflow diagram, what the coach never does, prompt iterations and key results, privacy and limitations.
- Use it in your own AI page: copy-paste prompt and a downloadable `SKILL.md`.
- Real test outputs in `data-source/` (coach runs R3.1-S1, S2, S3, S4b, S5, S6, R3-X1 and R3.1-X4; baselines B-S1, S2, S4, S5, S6).
- Prep sheet fields for real outputs: verbatim extra blocks, "What I bring", agenda times as written, a note under the agenda, "From your notes" under Verify first, and decisions without listed options.
- Clarifying state (R3-X1): the questions first, then "Use example answers" shows the fixed answer and the sheet. Shown for typed kick-off notes under 15 words and on How it works.
- `src/data/fallbacks.json`: which example sheet typed notes get. The first ready scenario in each list wins.
- Data tests: every sheet's runId matches a file in `data-source/coach/`, model and minutes come from the front matter, and every text is copied verbatim from its source.
- `docs/evaluation.md`, all prompt versions in `docs/prompts/` (baseline, R1, R2, R3, R3.1), the skill files in `docs/skill/` and `docs/ai-use-disclosure.md`.
- How it works shows the real evaluation: the prompt versions with hard passes and soft average, what the plain prompt did, the final results and where the coach does not work, with a link to `docs/evaluation.md`. Every text comes from that file, and a test checks it.
- Peer test section on How it works with the results of the blind comparison (n = 9).
- Screenshots of the main screens in `docs/screenshots/`.
- Complete README: focus, prompt workflow, use in your own AI, evaluation in short, limitations, privacy, AI use and screenshots.
- Talk mode (`/#/talk`): the final presentation in the app's design. Every beat is a flat layout and the same objects morph from beat to beat (View Transitions): the crumpled note lands in the live app, the app shrinks into a chat window with the plain prompt, the three invented topics become the three promises and then the marks on one version card, the card multiplies into the wall of 39 runs, and everything folds back into the note that unfolds into the prep sheet.
- The real prompts in the talk (talk spec revision 2, stage 1): the version card is now a prompt sheet with the verbatim text of each version from `docs/prompts/`. New lines against the previous version carry a light marker, the camera zooms onto the passage being talked about (11 clicks, with a switch to merge the full views of R1, R3 and R3.1 into their zoom), the HSLU fact sheet lies next to R2 until a click drops it, and Aaron's test note appears next to the sheet.
- The chat window in the talk (talk spec revision 2, stage 2): instead of the side-by-side comparison, the app shrinks into the input field of a plain chat window with the baseline prompt and Luca's notes. On the click the answer streams in, a word-by-word offline replay of the logged run B-S2 (Claude Haiku, verbatim). The window then scrolls to the three invented topics, marks them red, and they lift out as the promise cards. A click during the stream only completes it. Aaron's R2 test note is now shown as a verbatim excerpt with ellipses.
- The wall as a scenario × version matrix (talk spec revision 1): one column per version plus ChatGPT and Gemini, tiles flip to Pass / Fail column by column, and the S4 row shows the decision blind spot.
- Context for the blind spot (talk spec revision 2, stage 3): a new click shows the two clashing lines of Mia's S4 notes (the decision from meeting 1 and the quiet doubt), marked and joined by a line, before Haiku (R3.1-S4b, now from the same notes instead of R3.1-S5: no marker, a dashed empty slot) and Gemini (R3.1-P4, marker highlighted) grow out of their cells.
- Peer test beat in the talk (talk spec revision 2, stage 4): the X2 card shrinks into one bar with the blind-comparison answers (coach sheet, plain AI sheet B-S2, neither), "x of n" with n always shown, counts instead of percentages below n = 10, an icon and a word on every answer. The numbers live in one `peerTest` block (a visible tag while the numbers are placeholders); a switch adds one supporting result as a second click.
- Peer test results in the talk: 9 classmates (1 smoke test excluded), 6 of 9 chose the coach sheet, 3 the plain AI sheet, none neither. Q7 and Q5 are filled in for the optional detail beat.
- The chat window in the talk can be scrolled by wheel, trackpad or touch once the answer is complete; the next click still moves on to the three topics.
- Limitation 2 in the talk now says the peer test ran with classmates, not with students writing a thesis; the card shows n from the peer test instead of the R1 vs R3.1 totals.
- The final check report (`docs/talk/final-check.md`), screenshots at 1920×1080 and 1280×720 and the PDF in `docs/talk/`.
- `scripts/talk-fps.mjs`: frame-rate check of every transition.
- Presenter view (`/#/talk/presenter`) in a second window, kept in sync offline: current and next beat, speaker, caption, a 7:00 countdown with colour states and per-section target versus actual time.
- One content file for all talk texts (`src/talk/talk-content.ts`) and verbatim run data (`src/talk/talk-data.ts`) checked against the spec and `data-source/`.
- `npm run talk:export`: backup export of every beat as PNG and one PDF; reduced-motion fallback with cross-fades.
- Talk docs: the specs and `docs/talk/README.md`.
- The slides of the final presentation as PowerPoint (`docs/talk/talk-backup.pptx`, one image per slide, no speaker notes).

### Changed

- The layout scales with the screen: 16 px base up to laptop width, growing to 20 px on large monitors and projectors.
- Calmer prep sheet: two typefaces, four text sizes, the margin column holds labels and notes, colour only on priority icons and the "Verify first" highlighter.
- On wide screens the sheet actions sit in a sticky rail next to the sheet.
- The sheets of S1–S6 and X4 are the real R3.1 outputs, copied verbatim (S4 is run R3.1-S4b). Scenario notes, context and baselines are the real test inputs and outputs, with reviewed compare annotations.
- The one-line goal on the sheet is optional, because the real outputs have none.
- "From your notes" shows the coach's text as written, without added quotation marks.
- Demo personas show only the meetings that have a real output: Mia and Jonas both meetings, Luca the kick-off, Sara the follow-up. The pre-submission example on the Journey is the real X4 output.
- The institutional-facts check covers every text on the sheet. It allows a phrase only if it is the student's own words from the notes and the sheet shows it under Verify first (X4 repeats "60 pages" in a question and lists it under Verify first).
- Use it in your own AI shows `docs/skill/copy-paste-prompt.md` as it is. "Copy prompt" copies only the prompt in its code block, and the download is `docs/skill/thesis-meeting-prep-coach/SKILL.md`.
- "Where we tested it" on Use it in your own AI takes its numbers from the evaluation.
- The spec lists the prompt files as they are named in `docs/prompts/`.
- R3 soft average corrected to 2.69, and the decision blind spot described as in the final report (Haiku missed it in every directly written sheet, caught it once in a second turn; Gemini and Claude Opus 5.5 caught it).
- The README links the presentation (PDF, PowerPoint, the talk in the app).
- `CLAUDE.md` names the fonts the app uses (Newsreader, Atkinson Hyperlegible Next).
- The AI-use disclosure also covers the talk mode and the speaking script.

### Removed

- The Mia (meeting 2) demo beat in the talk: the live demo now goes from Luca's sheet straight to the chat window.
- The speaking script, the speaker notes and the cue lines in the presenter view, the DRAFT markers and `npm run talk:check`, and the backup video with `npm run talk:video`: the talk has been given.
- Placeholder sheets S3, S4 and X4.
- Placeholder prompt comparison (`comparison.json`), placeholder prompt and placeholder `SKILL.md`.

[Unreleased]: https://github.com/aaron-binzegger/thesis-meeting-prep-coach/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/aaron-binzegger/thesis-meeting-prep-coach/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/aaron-binzegger/thesis-meeting-prep-coach/releases/tag/v0.1.0
