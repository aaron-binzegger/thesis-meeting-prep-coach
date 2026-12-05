#!/usr/bin/env node
/**
 * Backup video of the talk (talk spec revision 2, stage 4): a screen recording of the full
 * click-through, no audio, as a fallback if the live demo fails. Also the offline check:
 * every request that leaves localhost is blocked and reported.
 *
 *   npm run build && node scripts/record-talk.mjs [--out=docs/talk/talk-backup.webm] [--size=1920x1080]
 *
 * Steps through every beat with Page Down in a headless Edge or Chrome (motion on), waits
 * for the chat answer to stream in and clicks "Prepare my meeting" in the live demo beats.
 * Exits with code 1 if anything tried to reach the network, a font did not load or the QR
 * codes are missing.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, rm } from 'node:fs/promises';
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
const out = path.resolve(root, String(args.out ?? 'docs/talk/talk-backup.webm'));
const PORT = 4183;
const HOST = `localhost:${PORT}`;
const BASE = `http://${HOST}/thesis-meeting-prep-coach/`;
/** How long each beat stays on screen in the video (ms). */
const DWELL = Number(args.dwell ?? 3000);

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

let browser;
for (const options of process.env.TALK_BROWSER
  ? [{ channel: process.env.TALK_BROWSER }]
  : [{ channel: 'msedge' }, { channel: 'chrome' }]) {
  try {
    browser = await chromium.launch({ ...options, headless: true });
    break;
  } catch {
    /* try the next one */
  }
}
if (!browser) {
  server.kill();
  throw new Error('No Edge or Chrome found (set TALK_BROWSER).');
}

const tmp = path.join(root, 'talk-export', 'video-tmp');
await rm(tmp, { recursive: true, force: true });
await mkdir(tmp, { recursive: true });
const external = [];
const problems = [];
let failed = false;
try {
  const context = await browser.newContext({
    viewport: { width, height },
    recordVideo: { dir: tmp, size: { width, height } },
  });
  // Offline: nothing may leave localhost (fonts, data, chat replay, QR codes are all local).
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.host === HOST || url.protocol === 'data:' || url.protocol === 'blob:')
      return route.continue();
    external.push(url.href);
    return route.abort();
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  await page.goto(`${BASE}#/talk?beat=0&motion=full`);
  await page.locator('[data-talk-ready="true"]').waitFor();
  const count = Number(await page.locator('[data-beat-count]').getAttribute('data-beat-count'));
  await page.waitForTimeout(DWELL);

  for (let i = 1; i < count; i++) {
    await page.keyboard.press('PageDown');
    await page.locator(`[data-beat="${i}"]`).waitFor();
    const id = await page.locator('[data-beat-id]').getAttribute('data-beat-id');
    if (id?.startsWith('demo-')) {
      // The live demo: click "Prepare my meeting" and let the sheet show.
      const frame = page.frameLocator(`iframe[data-demo="${id.slice(5)}"]`);
      await page.waitForTimeout(1500);
      await frame.getByRole('button', { name: 'Prepare my meeting' }).click();
      await frame.getByRole('heading', { level: 1 }).first().waitFor();
      await page.waitForTimeout(DWELL + 1500);
      // Back to the talk: the clicker keys go to the talk again.
      await page.keyboard.press('Escape');
      continue;
    }
    if (id === 'chat-stream') {
      // Let the answer stream in completely (a click during the stream only completes it).
      await page
        .waitForFunction(() => document.documentElement.hasAttribute('data-chat-streaming'), null, {
          timeout: 3000,
        })
        .catch(() => {});
      await page.waitForFunction(
        () => !document.documentElement.hasAttribute('data-chat-streaming'),
        null,
        { timeout: 20000 },
      );
    }
    await page.waitForTimeout(DWELL);
  }

  // Offline check of the last beat: fonts loaded, QR codes drawn.
  const check = await page.evaluate(async () => {
    await document.fonts.ready;
    const families = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family);
    return { families: [...new Set(families)], qr: document.querySelectorAll('svg path').length };
  });
  if (!check.families.some((f) => /Newsreader/i.test(f))) problems.push('serif font not loaded');
  if (!check.families.some((f) => /Atkinson/i.test(f))) problems.push('sans font not loaded');
  if (check.qr < 2) problems.push('QR codes missing');
  console.log(`Fonts loaded: ${check.families.join(', ')}`);

  const video = page.video();
  await context.close();
  await mkdir(path.dirname(out), { recursive: true });
  await rm(out, { force: true });
  await video.saveAs(out);
  console.log(`Video: ${path.relative(root, out)} (${count} beats)`);
} finally {
  await browser.close();
  server.kill();
  // The browser may still hold the raw recording for a moment.
  await rm(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }).catch(() => {});
}

if (external.length) {
  failed = true;
  console.error(`Offline check FAILED, requests outside localhost:\n  ${external.join('\n  ')}`);
} else {
  console.log('Offline check passed: no request left localhost.');
}
if (problems.length) {
  failed = true;
  console.error(problems.join('\n'));
}
process.exit(failed ? 1 : 0);
