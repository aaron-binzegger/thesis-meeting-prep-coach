#!/usr/bin/env node
/**
 * Frame-rate check of every morph in the talk (talk spec revision 1, section 4).
 *
 *   npm run build && node scripts/talk-fps.mjs [--headed] [--runs=3] [--size=1920x1080] [--verbose] [--trace=file.json]
 *
 * Steps through the talk with Page Down in an installed Edge or Chrome, records the
 * frame times (requestAnimationFrame) while each View Transition animates (after the
 * snapshots are taken, which costs one frame before anything moves), and prints one
 * line per transition: the median over several walks of the average fps and the worst
 * frame. The chat answer streaming in (revision 2, stage 2) is measured as an extra line.
 * Exits with code 1 if any transition's median is below 55 fps. Use --headed on
 * the presentation laptop: headless Chrome renders without the GPU. `--trace` also writes a Chrome performance trace.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  }),
);
const [width, height] = String(args.size ?? '1920x1080')
  .split('x')
  .map(Number);
const PORT = 4181;
const BASE = `http://localhost:${PORT}/thesis-meeting-prep-coach/`;
const MIN_FPS = 55;

if (!existsSync(path.join(root, 'dist', 'index.html'))) {
  console.error('No production build found. Run `npm run build` first.');
  process.exit(1);
}

const vite = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
const server = spawn(process.execPath, [vite, 'preview', '--port', String(PORT), '--strictPort'], {
  cwd: root,
  stdio: 'ignore',
});
for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(BASE)).ok) break;
  } catch {
    /* not up yet */
  }
  await new Promise((r) => setTimeout(r, 250));
}

const wanted = process.env.TALK_BROWSER;
let browser;
for (const options of wanted
  ? [{ channel: wanted }]
  : [{ channel: 'msedge' }, { channel: 'chrome' }]) {
  try {
    browser = await chromium.launch({
      ...options,
      headless: !args.headed,
      // A headed window behind other windows would otherwise be throttled to 1 fps.
      args: [
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--disable-background-timer-throttling',
      ],
    });
    break;
  } catch {
    /* try the next one */
  }
}
if (!browser) {
  server.kill();
  throw new Error('No Edge or Chrome found (set TALK_BROWSER).');
}

let failed = false;
try {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${BASE}#/talk?beat=0&motion=full`);
  await page.locator('[data-talk-ready="true"]').waitFor();
  await page
    .frameLocator('iframe[data-demo="luca"]')
    .getByRole('button', { name: 'Prepare my meeting', includeHidden: true })
    .waitFor({ state: 'attached' });
  const count = Number(await page.locator('[data-beat-count]').getAttribute('data-beat-count'));
  if (args.trace)
    await browser.startTracing(page, { path: String(args.trace), screenshots: false });

  const RUNS = Number(args.runs ?? 3);
  console.log(`${width}x${height} · ${browser.version()} · median of ${RUNS} walks`);
  /** results[i] = one measurement per walk for the transition into beat i. */
  const results = [];
  for (let walk = 0; walk < RUNS; walk++) {
    if (walk > 0) {
      await page.keyboard.press('Home');
      await page.waitForTimeout(1500);
    }
    for (let i = 1; i < count; i++) {
      const from = await page.locator('[data-beat-id]').getAttribute('data-beat-id');
      // Record frames from the first frame after the snapshots until the morph is over.
      await page.evaluate(() => {
        const w = window;
        w.__frames = [];
        w.__started = false;
        w.__done = false;
        const tick = (t) => {
          const html = document.documentElement;
          const morphing = html.hasAttribute('data-morph');
          if (html.hasAttribute('data-morph-running')) w.__started = true;
          if (w.__started && !morphing) {
            w.__done = true;
            return;
          }
          if (w.__started) w.__frames.push(t);
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      await page.keyboard.press('PageDown');
      await page.waitForFunction(() => window.__done === true, null, { timeout: 8000 });
      const frames = await page.evaluate(() => window.__frames);
      const to = await page.locator('[data-beat-id]').getAttribute('data-beat-id');
      const gaps = frames.slice(1).map((t, k) => t - frames[k]);
      const total = frames.at(-1) - frames[0];
      (results[i] ??= { label: `${from} → ${to}`, runs: [] }).runs.push({
        fps: gaps.length ? (gaps.length / total) * 1000 : 0,
        worst: Math.max(0, ...gaps),
        long: gaps.filter((g) => g > 20).length,
        frames: gaps.length,
        gaps,
      });
      // Chat window: measure the answer streaming in, and let it finish (a click during the
      // stream would only complete it).
      if (to === 'chat-stream') {
        const stream = await page.evaluate(
          () =>
            new Promise((resolve) => {
              const frames = [];
              const t0 = performance.now();
              let seen = false;
              const tick = (t) => {
                const on = document.documentElement.hasAttribute('data-chat-streaming');
                if (on) {
                  seen = true;
                  frames.push(t);
                }
                if ((seen && !on) || (!seen && performance.now() - t0 > 3000))
                  return resolve(frames);
                requestAnimationFrame(tick);
              };
              requestAnimationFrame(tick);
            }),
        );
        const sgaps = stream.slice(1).map((t, k) => t - stream[k]);
        const stotal = stream.at(-1) - stream[0];
        (results[i + 0.5] ??= { label: 'chat-stream (answer streaming)', runs: [] }).runs.push({
          fps: sgaps.length ? (sgaps.length / stotal) * 1000 : 0,
          worst: Math.max(0, ...sgaps),
          long: sgaps.filter((g) => g > 20).length,
          frames: sgaps.length,
          gaps: sgaps,
        });
      }
      await page.waitForTimeout(250);
    }
  }
  const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  const ordered = Object.keys(results)
    .map(Number)
    .sort((a, b) => a - b)
    .map((k) => results[k]);
  for (const r of ordered) {
    const fps = median(r.runs.map((x) => x.fps));
    const worst = median(r.runs.map((x) => x.worst));
    const ok = fps >= MIN_FPS;
    if (!ok) failed = true;
    console.log(
      `${ok ? 'ok  ' : 'SLOW'} ${r.label.padEnd(42)} ${fps.toFixed(1).padStart(5)} fps  worst ${worst.toFixed(1).padStart(5)} ms   per walk: ${r.runs.map((x) => x.fps.toFixed(0)).join(' / ')} fps`,
    );
    if (args.verbose && !ok) {
      r.runs.forEach((x) => console.log(`       ${x.gaps.map((g) => g.toFixed(0)).join(' ')}`));
    }
  }
  if (args.trace) {
    await browser.stopTracing();
    console.log(`Trace: ${args.trace}`);
  }
} finally {
  await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
