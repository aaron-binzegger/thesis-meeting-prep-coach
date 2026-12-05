/**
 * Geometry of the prompt sheet (talk spec revision 2, stage 1): its lines per version,
 * the full view and the camera on each zoom target, in stage pixels.
 */
import {
  DEFAULT_CHAR_EM,
  findBlock,
  fitCamera,
  linesBox,
  promptLines,
  sheetSize,
  type Camera,
  type SheetLine,
} from '../prompt.ts';
import {
  previousVersion,
  prompts,
  promptZooms,
  versionOrder,
  type VersionId,
} from '../talk-data.ts';
import { PROMPT_CLIP, PROMPT_VIEW } from './layout.ts';

/** The prompt text's font: monospace from the system (no external fonts). */
export const MONO_FONT = "ui-monospace, 'Cascadia Mono', Consolas, 'Courier New', monospace";

let charEmCache: number | null = null;

/** Monospace character width in em, measured once in the browser (jsdom: the default). */
export function measureCharEm(): number {
  if (charEmCache !== null) return charEmCache;
  if (typeof document === 'undefined' || !document.body) return DEFAULT_CHAR_EM;
  const probe = document.createElement('span');
  probe.textContent = '0000000000';
  probe.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font:40px ${MONO_FONT}`;
  document.body.appendChild(probe);
  const width = probe.offsetWidth;
  probe.remove();
  charEmCache = width > 0 ? width / 10 / 40 : DEFAULT_CHAR_EM;
  return charEmCache;
}

const sheets = new Map<string, { lines: SheetLine[]; size: { w: number; h: number } }>();

/** The sheet of one version: its lines (with the line diff) and its size. */
export function sheetOf(version: VersionId, charEm: number) {
  const key = `${version}@${charEm}`;
  let sheet = sheets.get(key);
  if (!sheet) {
    const before = previousVersion(version);
    const lines = promptLines(prompts[version], before ? prompts[before] : undefined);
    sheet = { lines, size: sheetSize(lines.length, charEm) };
    sheets.set(key, sheet);
  }
  return sheet;
}

/** Lines of the longest prompt: the full views of R1–R3.1 share its scale (the sheet grows). */
const LONGEST = Math.max(...versionOrder.map((v) => promptLines(prompts[v]).length));

/** Full view: the whole prompt, top-anchored and centred. The baseline is readable. */
export function fullCamera(
  version: VersionId,
  size: { w: number; h: number },
  charEm: number,
): Camera {
  const scale =
    version === 'baseline'
      ? Math.min(0.8, PROMPT_VIEW.w / size.w)
      : PROMPT_VIEW.h / sheetSize(LONGEST, charEm).h;
  return {
    scale,
    x: PROMPT_VIEW.x + (PROMPT_VIEW.w - size.w * scale) / 2,
    y: PROMPT_VIEW.y,
  };
}

/** The passage blocks of a zoom target, as visual line ranges on the sheet. */
export function zoomBlocks(lines: SheetLine[], zoomId: string): [number, number][] {
  const zoom = promptZooms[zoomId];
  if (!zoom) throw new Error(`Unknown zoom ${zoomId}`);
  let after = 0;
  return zoom.blocks.map((ref) => {
    const block = findBlock(lines, ref, after);
    after = block[1] + 1;
    return block;
  });
}

/** The camera on a zoom target: all its blocks fitted into the view. */
export function zoomCamera(lines: SheetLine[], blocks: [number, number][], charEm: number): Camera {
  const a = Math.min(...blocks.map((b) => b[0]));
  const b = Math.max(...blocks.map((b) => b[1]));
  return fitCamera(linesBox(lines, a, b, charEm), PROMPT_VIEW);
}

/** Line ranges outside the blocks (dimmed while zoomed). */
export function outside(count: number, blocks: [number, number][]): [number, number][] {
  const ranges: [number, number][] = [];
  let next = 0;
  for (const [a, b] of [...blocks].sort((x, y) => x[0] - y[0])) {
    if (a > next) ranges.push([next, a - 1]);
    next = b + 1;
  }
  if (next < count) ranges.push([next, count - 1]);
  return ranges;
}

/** CSS transform of the sheet inside the clip band. */
export const cameraTransform = (c: Camera) =>
  `translate(${c.x - PROMPT_CLIP.x}px, ${c.y - PROMPT_CLIP.y}px) scale(${c.scale})`;

/** Where the camera window lies on the sheet: the sheet clips itself there once zoomed. */
export function clipOn(c: Camera, size: { w: number; h: number }): string {
  const left = Math.max(0, (PROMPT_CLIP.x - c.x) / c.scale);
  const top = Math.max(0, (PROMPT_CLIP.y - c.y) / c.scale);
  const right = Math.max(0, size.w - (PROMPT_CLIP.x + PROMPT_CLIP.w - c.x) / c.scale);
  const bottom = Math.max(0, size.h - (PROMPT_CLIP.y + PROMPT_CLIP.h - c.y) / c.scale);
  return `inset(${top}px ${right}px ${bottom}px ${left}px)`;
}

/**
 * Leaving a zoom for another version: the zoomed sheet (its visible passage only, it is
 * clipped) shrinks back to where that passage lies on the new full sheet and fades, while
 * the new sheet fades in at its place. CSS for the View Transition of that step.
 */
export function zoomOutCss(
  from: { version: VersionId; zoom: string },
  to: VersionId,
  charEm = measureCharEm(),
): string {
  const old = sheetOf(from.version, charEm);
  const z = zoomCamera(old.lines, zoomBlocks(old.lines, from.zoom), charEm);
  const f = fullCamera(to, sheetOf(to, charEm).size, charEm);
  // In the image's own (sheet) pixels: the group keeps the zoomed transform.
  const k = f.scale / z.scale;
  const dx = (f.x - z.x) / z.scale;
  const dy = (f.y - z.y) / z.scale;
  return `
::view-transition-old(card-zoom) { transform-origin: 0 0; animation: prompt-zoom-out var(--morph-ms) var(--morph-ease) both; mix-blend-mode: normal; }
@keyframes prompt-zoom-out { 55% { opacity: 1; } to { opacity: 0; transform: translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${k.toFixed(4)}); } }`;
}
