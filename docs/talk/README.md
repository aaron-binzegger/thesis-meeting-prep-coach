# Talk mode

The final talk (7 min + 2 min Q&A) runs inside the app: one 2.5D canvas, a camera that
glides from station to station, and the live demo as one of the stations. Spec:
[Talk Spec – Presentation Mode](./Talk%20Spec%20-%20Presentation%20Mode.md). Speaking guide:
[script.md](./script.md).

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
peer test results are in, replace the placeholder bar in
`src/talk/stations/WallStation.tsx` and the note of the `wall-peer` beat.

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

## Reduced motion

With _Reduce motion_ turned on in the operating system (`prefers-reduced-motion`), the
camera cross-fades between stations instead of flying, and nothing moves on screen. To
rehearse it without changing the system setting, add `&motion=reduce` to the talk URL.

## On-site checklist

- [ ] Laptop charged and plugged in, notifications off (Focus assist), screen saver off.
- [ ] `npm run build` done at home; `npm run preview` running; Wi-Fi not needed.
- [ ] Backup ready: `talk-export/talk.pdf` on the laptop and on a USB stick.
- [ ] Projector connected: **Win + P → Extend**.
- [ ] Talk window on the projector: drag it there, press **F11** (or **F**).
- [ ] Presenter view on the laptop screen (**P** in the talk window).
- [ ] Clicker: Page Down / Page Up moves both windows.
- [ ] Walk through once: title → demo (click _Prepare my meeting_) → Home.
- [ ] Browser zoom at 100 % in both windows (Ctrl + 0).
- [ ] If only mirroring works: the talk window alone is enough; notes are in
      `docs/talk/script.md` (print them).
- [ ] Presenter view: **Reset** the countdown just before you start.
