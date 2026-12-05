#!/usr/bin/env node
/**
 * Backup export of the talk: one PNG per beat and one PDF with a page per beat.
 *
 *   npm run talk:export                 # build, then export 1920×1080 PNGs + talk.pdf
 *   node scripts/export-talk.mjs --sizes=1920x1080,1280x720 --no-pdf
 *
 * Runs the production build through `vite preview` (offline) and drives an installed
 * Chromium-based browser (Microsoft Edge or Google Chrome) with playwright-core.
 * It steps through the talk with Page Down, like the clicker. In the live-demo beats it
 * also clicks "Prepare my meeting" and saves the sheet as an extra page.
 *
 * Options: --sizes=WxH[,WxH]  --out=dir  --no-pdf  --motion=none|reduce
 *          TALK_BROWSER=msedge|chrome|<path to browser executable>
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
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
const sizes = String(args.sizes ?? '1920x1080')
  .split(',')
  .map((s) => s.split('x').map(Number));
const outDir = path.resolve(root, String(args.out ?? 'talk-export'));
const makePdf = !args['no-pdf'];
const motion = String(args.motion ?? 'none');
const PORT = 4179;
const BASE = `http://localhost:${PORT}/thesis-meeting-prep-coach/`;

if (!existsSync(path.join(root, 'dist', 'index.html'))) {
  console.error('No production build found. Run `npm run build` first (or `npm run talk:export`).');
  process.exit(1);
}

async function startPreview() {
  const vite = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
  const child = spawn(process.execPath, [vite, 'preview', '--port', String(PORT), '--strictPort'], {
    cwd: root,
    stdio: 'ignore',
  });
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(BASE);
      if (res.ok) return child;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  child.kill();
  throw new Error(`vite preview did not start on port ${PORT}`);
}

async function launchBrowser() {
  const wanted = process.env.TALK_BROWSER;
  const attempts = wanted
    ? [existsSync(wanted) ? { executablePath: wanted } : { channel: wanted }]
    : [{ channel: 'msedge' }, { channel: 'chrome' }, {}];
  let lastError;
  for (const options of attempts) {
    try {
      return await chromium.launch({ ...options, headless: true });
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(`No Chromium-based browser found (set TALK_BROWSER). ${lastError}`);
}

const pad = (n) => String(n).padStart(2, '0');

async function waitForDemo(page, ref) {
  const frame = page.frameLocator(`iframe[data-demo="${ref}"]`);
  await frame.getByRole('button', { name: 'Prepare my meeting' }).waitFor({ timeout: 15000 });
  return frame;
}

async function exportSize(browser, [width, height]) {
  const dir = path.join(outDir, `${width}x${height}`);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`${BASE}#/talk?beat=0&motion=${motion}`);
  await page.locator('[data-talk-ready="true"]').waitFor();
  const count = Number(await page.locator('[data-beat-count]').getAttribute('data-beat-count'));
  const settle = motion === 'none' ? 700 : 2600;
  const files = [];

  for (let i = 0; i < count; i++) {
    if (i > 0) await page.keyboard.press('PageDown');
    await page.locator(`[data-beat="${i}"]`).waitFor();
    const id = await page.locator('[data-beat-id]').getAttribute('data-beat-id');
    if (id.startsWith('demo-')) await waitForDemo(page, id.slice(5));
    await page.waitForTimeout(settle);
    const file = path.join(dir, `beat-${pad(i)}-${id}.png`);
    await page.screenshot({ path: file });
    files.push(file);

    // Live demo: also capture the sheet after "Prepare my meeting".
    if (id.startsWith('demo-')) {
      const frame = await waitForDemo(page, id.slice(5));
      await frame.getByRole('button', { name: 'Prepare my meeting' }).click();
      await frame.getByRole('heading', { level: 1 }).first().waitFor();
      await page.waitForTimeout(1800);
      const sheetFile = path.join(dir, `beat-${pad(i)}b-${id}-sheet.png`);
      await page.screenshot({ path: sheetFile });
      files.push(sheetFile);
    }
  }
  await context.close();
  console.log(`${width}x${height}: ${files.length} images in ${path.relative(root, dir)}`);
  if (errors.length) console.warn(`Console errors:\n  ${errors.join('\n  ')}`);
  return { files, width, height };
}

async function writePdf(browser, { files, width, height }) {
  const page = await browser.newPage();
  const images = await Promise.all(files.map((f) => readFile(f, 'base64')));
  await page.setContent(
    `<!doctype html><html><head><style>
      @page { size: ${width}px ${height}px; margin: 0; }
      html, body { margin: 0; }
      img { display: block; width: ${width}px; height: ${height}px; break-after: page; }
    </style></head><body>${images.map((b) => `<img src="data:image/png;base64,${b}">`).join('')}</body></html>`,
  );
  const file = path.join(outDir, 'talk.pdf');
  await writeFile(
    file,
    await page.pdf({ width: `${width}px`, height: `${height}px`, printBackground: true }),
  );
  console.log(`PDF: ${path.relative(root, file)} (${files.length} pages)`);
}

const server = await startPreview();
let browser;
try {
  browser = await launchBrowser();
  const results = [];
  for (const size of sizes) results.push(await exportSize(browser, size));
  if (makePdf) await writePdf(browser, results[0]);
} finally {
  await browser?.close();
  server.kill();
}
