# Talk mode

The final talk (7 min + 2 min Q&A) runs inside the app. Every beat is one flat, straight
layout; between beats the same objects stay and morph (move, resize, change content),
like PowerPoint's Morph. The live demo is one of the beats. Spec:
[Talk Spec – Presentation Mode](./Talk%20Spec%20-%20Presentation%20Mode.md) and
[Revision 1 (Morph)](./Talk%20Spec%20-%20Revision%201%20%28Morph%29.md), and for the prompt
design part [Revision 2 · Stage 1 (Prompt evolution)](./Talk%20Spec%20-%20Revision%202%20Stage%201%20%28Prompt%20Evolution%29.md), for the chat window
[Revision 2 · Stage 2 (Chat window)](./Talk%20Spec%20-%20Revision%202%20Stage%202%20%28Chat%20Window%29.md), for the blind spot
[Stage 3](./Talk%20Spec%20-%20Revision%202%20Stage%203%20%28Blind%20Spot%20Context%29.md) and for the peer test and the final check
[Stage 4](./Talk%20Spec%20-%20Revision%202%20Stage%204%20%28Peer%20Test%20and%20Final%20Check%29.md). Speaking guide:
[script.md](./script.md). Runs in current Chrome or Edge.

## How the morph works

Only the current beat is in the page. Objects that live on in the next beat carry the same
_morph name_ in both layouts, and the browser's View Transitions move and resize them and
cross-fade their content (transform and opacity only, on snapshots). New objects grow out
of an invisible stand-in where they come from, so nothing appears from nowhere.

- Layouts per beat: `src/talk/scene/` (positions in `layout.ts`, one 1920 × 1080 grid).
- The morph chain and the extra choreography per transition (flips, staggers, the app
  growing around the note): `src/talk/morphs.ts`.
- One duration and easing for the whole talk: `src/talk/talk-morph.css`.

## The chat window (demo → promises)

At _"couldn't I just ask ChatGPT?"_ the app shrinks into the input field of a plain chat
window. The input holds the baseline prompt with Luca's notes; on the next click the
message moves up and the answer streams in word by word. It is a **replay** of our logged
run B-S2 (Claude Haiku): fully offline, always the same, verbatim from
`docs/prompts/baseline.md` and `data-source/baseline/B-S2.md` (a test checks it). The next
click scrolls to the three topics it invented and marks them red; they lift out as the
three promise cards.

- Header label and the input placeholder: `labels` in `src/talk/talk-content.ts` (drafts).
- Streaming speed: `chatReplay.streamMs` in the same file (7 s).
- **A click while the answer streams only completes it.** The click after that goes to the
  three topics, so a quick double click never skips them (also from the presenter view).
- The words are laid out once and only made visible; scrolling is a transform. With
  reduced motion (and in the export) the whole answer is there at once.

## The prompt sheet (prompt design part)

The five versions show the **real prompt** of each version, loaded verbatim from
`docs/prompts/*.md` (never retyped). The baseline is readable in full; from R1 on the
whole prompt is shown small, so the audience sees it grow, and lines that are new against
the previous version carry a light marker (line diff). Per click the camera zooms onto the
passage Aaron talks about, the rest dims, and the next version starts from the full view.

- Beats, cues and captions: the `versions` beats in `src/talk/talk-content.ts`.
- **Merge switch:** `promptDesign.mergeFullViews` in the same file. `false` = 11 clicks;
  `true` = 8 clicks: the full views of R1, R3 and R3.1 are held for `holdMs`, then the
  camera zooms in by itself. Decide after the rehearsal.
- Zoom targets (verbatim quotes and where they are): `promptZooms` in
  `src/talk/talk-data.ts`. A test checks every quote against the prompt files and that
  each zoom is at least 18 px on a 1280 × 720 screen.
- Zooms within a version are CSS transitions of the live sheet (transform and opacity);
  between versions the View Transition morphs the sheet. The text is laid out at its
  zoomed size and scaled down for the full view, so it stays sharp.

## Start the talk

Always present from the production build. It runs fully offline (no CDN, no external fonts).

```sh
npm install          # once, while you still have internet
npm run build
npm run preview      # http://localhost:4173/thesis-meeting-prep-coach/
```

- **Talk window:** <http://localhost:4173/thesis-meeting-prep-coach/#/talk>
- **Presenter view:** <http://localhost:4173/thesis-meeting-prep-coach/#/talk/presenter>
  (or press **P** in the talk window)

Both windows stay in sync in both directions (same browser, any number of windows). The
current beat is in the URL (`?beat=7`), so a reload keeps the place.

| Key                               | Action                                  |
| --------------------------------- | --------------------------------------- |
| → · ↓ · Space · Enter · Page Down | next beat (clicker: Page Down)          |
| ← · ↑ · Backspace · Page Up       | previous beat (clicker: Page Up)        |
| Home / End                        | title / last beat                       |
| P                                 | open the presenter view (talk window)   |
| F                                 | full screen (talk window, or press F11) |
| B or .                            | black screen on/off (talk window)       |
| Esc                               | leave the live app, keys go to the talk |

**Live demo (beats 2 and 3):** the real app runs inside the canvas (Luca, then Mia,
meeting 2). Click into it as usual. While the focus is inside the app, Space and the arrow
keys belong to the app; the clicker (Page Up/Down) still moves the talk, and Esc hands the
keys back to the talk. The demo starts fresh every time the talk returns to the title.

**Presenter view:** current and next beat, speaker, speaker notes, a 7:00 countdown
(neutral, yellow from 1:00, red at 0:00, then counting the overtime) and, per section,
the target time next to the actual time. The countdown starts with the first step away
from the title, or with **Start**.

## Change texts and beats

Everything the talk says lives in **`src/talk/talk-content.ts`**: the order of the beats,
the on-screen captions (≤ 6 words, checked by a test), the labels, the speakers, the
speaker notes and the section target times. All of it is marked
`// DRAFT – Aaron & Darvin rewrite` (HSLU rule: no AI-written slide text).

Real data (the 39 runs, output snippets) lives in `src/talk/talk-data.ts` and is copied
verbatim from appendix A/B of the spec and `data-source/`. A test checks it. When the
peer test numbers live in the `peerTest` block of the same file (see "Peer test" below).

## Peer test (evaluation)

After the X2 card, the card shrinks into one horizontal bar: how many classmates took the
**coach sheet**, the **plain AI sheet** (B-S2, the answer the chat window streamed) or
**neither** (survey Q3). The big number is "x of n"; n is always shown. Below n = 10 the
slide shows counts, never percentages, and no decimals. Every segment has an icon, the
legend a word and the count.

- **The numbers:** `peerTest` in `src/talk/talk-data.ts`, the only block that changes when the
  survey summary is in. Set `status: 'final'` with the real numbers.
- **Placeholder tag:** while `status` is `'PLACEHOLDER'` the slide shows a red "Placeholder"
  tag, and the final check fails.
- **One supporting result (P2):** `peerTestDesign.detail` in `src/talk/talk-content.ts`:
  `'off'` (default), `'q7'` (most useful part), `'q5'` (which sheet decided for the
  student) or `'q2q4'` (prepared before → after). Anything but `'off'` adds one click: the
  bar stays and one line grows below it.

## Final check

```sh
npm run talk:check              # always-on checks
npm run talk:check -- --final   # before the talk: then the build
```

With `--final` it fails while the peer test placeholder tag is on the slide or any text in
`src/talk/talk-content.ts` is still marked `// DRAFT – Aaron & Darvin rewrite` (the list of
what is left is printed, grouped by section). When both are done it runs the production
build. The last report is in [final-check.md](./final-check.md).

## Backup video

```sh
npm run talk:video
```

Records the full click-through (no audio) to `docs/talk/talk-backup.webm` in a headless Edge
or Chrome, with "Prepare my meeting" clicked in the demo, and checks offline use on the way:
any request that leaves localhost fails the run, and so do missing fonts or QR codes.
Record it again after the texts and the peer test numbers are final.

## Backup export (PDF and PNG)

```sh
npm run talk:export
```

Builds the app, steps through every beat with Page Down in a headless Microsoft Edge or
Google Chrome (whichever is installed), and writes:

- `talk-export/1920x1080/beat-NN-<id>.png`: one image per beat, plus the live demo's
  sheets (`beat-01b-…`, `beat-02b-…`)
- `talk-export/talk.pdf`: one page per image

Options: `node scripts/export-talk.mjs --sizes=1920x1080,1280x720 --no-pdf`. Set
`TALK_BROWSER=chrome` (or a path to a browser executable) to pick the browser.
Open the PDF full screen if the live talk fails.

## Frame rate

```sh
npm run build
node scripts/talk-fps.mjs --headed
```

Walks through the talk three times in Edge or Chrome and prints the median frame rate of
every transition (measured from the first animated frame), plus a line for the chat answer
streaming in. Anything below 55 fps is marked
`SLOW`. Run it on the presentation laptop, plugged in, with `--headed` (headless Chrome
renders without the GPU). `--trace=trace.json` also saves a Chrome performance trace.

## Reduced motion

With _Reduce motion_ turned on in the operating system (`prefers-reduced-motion`), the
stage cross-fades between beats and nothing moves. To
rehearse it without changing the system setting, add `&motion=reduce` to the talk URL.

## On-site checklist

- [ ] Laptop charged and plugged in, notifications off (Focus assist), screen saver off.
- [ ] `npm run build` done at home; `npm run preview` running; Wi-Fi not needed.
- [ ] Backup ready: `talk-export/talk.pdf` (or `docs/talk/talk.pdf`) and
      `docs/talk/talk-backup.webm` on the laptop and on a USB stick.
- [ ] `npm run talk:check -- --final` passes (no placeholder, no DRAFT text left).
- [ ] Projector connected: **Win + P → Extend**.
- [ ] Talk window on the projector: drag it there, press **F11** (or **F**).
- [ ] Presenter view on the laptop screen (**P** in the talk window).
- [ ] Clicker: Page Down / Page Up moves both windows.
- [ ] Walk through once: title → demo (click _Prepare my meeting_) → Home.
- [ ] Browser zoom at 100 % in both windows (Ctrl + 0).
- [ ] If only mirroring works: the talk window alone is enough; notes are in
      `docs/talk/script.md` (print them).
- [ ] Presenter view: **Reset** the countdown just before you start.
