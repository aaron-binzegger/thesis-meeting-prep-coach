/**
 * The prompt sheet (talk spec revision 2, stage 1): the real prompt text of each version,
 * laid out as monospace lines on one sheet. Pure helpers, no React.
 *
 * - `promptText` takes the prompt verbatim out of a docs/prompts/*.md file.
 * - `promptLines` wraps long lines for the sheet (only line breaks are added) and marks the
 *   lines that are new compared with the previous version (line diff).
 * - `findBlock` locates a quoted passage, `cameraFor` computes the zoom onto it.
 */

/** The prompt inside the ```text block of a docs/prompts/*.md file, verbatim. */
export function promptText(markdown: string): string {
  const start = markdown.indexOf('```text\n');
  const end = markdown.lastIndexOf('\n```');
  if (start < 0 || end <= start) throw new Error('No ```text block in the prompt file');
  return markdown.slice(start + '```text\n'.length, end).replace(/\r/g, '');
}

/** Characters per line on the sheet; longer lines wrap at a space. */
export const SHEET_COLUMNS = 92;

export interface SheetLine {
  /** Text of this visual line (a long source line becomes several). */
  text: string;
  /** Index of the source line in the prompt. */
  source: number;
  /** True when the source line is not in the previous version (line diff). */
  isNew: boolean;
}

/** Wraps one source line at spaces so no piece is longer than `columns`. */
export function wrapLine(line: string, columns = SHEET_COLUMNS): string[] {
  if (line.length <= columns) return [line];
  const pieces: string[] = [];
  let rest = line;
  while (rest.length > columns) {
    let cut = rest.lastIndexOf(' ', columns);
    if (cut <= 0) cut = columns;
    pieces.push(rest.slice(0, cut));
    rest = rest.slice(cut + 1);
  }
  pieces.push(rest);
  return pieces;
}

/**
 * Which lines of `next` are new compared with `previous`: the lines outside the longest
 * common subsequence of the two (exact line match). Empty lines are never new.
 */
export function newLines(previous: string[] | undefined, next: string[]): boolean[] {
  if (!previous) return next.map(() => false);
  const n = previous.length;
  const m = next.length;
  // lcs[i][j] = LCS length of previous[i..] and next[j..]
  const lcs = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      lcs[i]![j] =
        previous[i] === next[j]
          ? lcs[i + 1]![j + 1]! + 1
          : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
  const isNew = next.map(() => true);
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (previous[i] === next[j]) {
      isNew[j] = false;
      i++;
      j++;
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) i++;
    else j++;
  }
  return isNew.map((v, k) => v && next[k]!.trim() !== '');
}

/** The visual lines of a prompt on the sheet, with the line diff against `previous`. */
export function promptLines(text: string, previous?: string): SheetLine[] {
  const lines = text.split('\n');
  const fresh = newLines(previous?.split('\n'), lines);
  return lines.flatMap((line, source) =>
    wrapLine(line).map((piece) => ({ text: piece, source, isNew: fresh[source]! })),
  );
}

/** A passage on the sheet: from the line that starts with `from` to the one with `to`. */
export interface BlockRef {
  from: string;
  to: string;
}

/** First and last visual line (inclusive) of a passage, or throws if it is not verbatim. */
export function findBlock(lines: SheetLine[], ref: BlockRef, after = 0): [number, number] {
  const starts = (i: number, s: string) => lines[i]!.text.trimStart().startsWith(s);
  let a = after;
  while (a < lines.length && !starts(a, ref.from)) a++;
  let b = a;
  while (b < lines.length && !starts(b, ref.to)) b++;
  if (b >= lines.length) throw new Error(`Passage not found: ${ref.from} … ${ref.to}`);
  // A wrapped source line belongs to the passage as a whole.
  while (b + 1 < lines.length && lines[b + 1]!.source === lines[b]!.source) b++;
  return [a, b];
}

/** Whitespace-normalised text, for verbatim checks across line breaks. */
export const normalise = (s: string) => s.replace(/\s+/g, ' ').trim();

/**
 * True when every part of `quote` (split at "…") appears in `text`, in order
 * (whitespace-normalised). The spec quotes passages with "…" for left-out words.
 */
export function quotedVerbatim(text: string, quote: string): boolean {
  const flat = normalise(text);
  let at = 0;
  for (const part of quote.split('…').map(normalise).filter(Boolean)) {
    const found = flat.indexOf(part, at);
    if (found < 0) return false;
    at = found + part.length;
  }
  return true;
}

// ── Geometry (stage pixels) ─────────────────────────────────────────────────

/** The text is laid out at its zoomed size and scaled down for the full view (stays sharp). */
export const SHEET_FONT = 40;
export const SHEET_LINE = 48;
export const SHEET_PAD_X = 64;
export const SHEET_PAD_Y = 48;
/** Monospace character width in em, until it is measured in the browser. */
export const DEFAULT_CHAR_EM = 0.6;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Camera {
  x: number;
  y: number;
  scale: number;
}

export function sheetSize(lineCount: number, charEm = DEFAULT_CHAR_EM): { w: number; h: number } {
  return {
    w: Math.ceil(SHEET_COLUMNS * charEm * SHEET_FONT) + 2 * SHEET_PAD_X,
    h: lineCount * SHEET_LINE + 2 * SHEET_PAD_Y,
  };
}

/** Top of visual line `i` on the sheet. */
export const lineTop = (i: number) => SHEET_PAD_Y + i * SHEET_LINE;

/** Box of lines a..b (inclusive) on the sheet, `chars` wide, with a small margin. */
export function linesBox(
  lines: SheetLine[],
  a: number,
  b: number,
  charEm = DEFAULT_CHAR_EM,
  margin = 8,
): Box {
  const chars = Math.max(24, ...lines.slice(a, b + 1).map((l) => l.text.length));
  return {
    x: SHEET_PAD_X - margin,
    y: lineTop(a) - margin,
    w: chars * charEm * SHEET_FONT + 2 * margin,
    h: (b - a + 1) * SHEET_LINE + 2 * margin,
  };
}

/** The camera that fits `box` (sheet coordinates) into `view` (stage), centred, at most 1:1. */
export function fitCamera(box: Box, view: Box): Camera {
  const scale = Math.min(1, view.w / box.w, view.h / box.h);
  return {
    scale,
    x: view.x + (view.w - box.w * scale) / 2 - box.x * scale,
    y: view.y + (view.h - box.h * scale) / 2 - box.y * scale,
  };
}
