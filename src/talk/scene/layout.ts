/**
 * Where every object sits on each beat (stage pixels, 1920 × 1080). Kept in one place
 * because objects of one beat grow out of objects of another (ghosts need both boxes).
 */
import { morphIdent } from '../morph.ts';
import { CONTENT_BOTTOM, CONTENT_TOP, CONTENT_W, MARGIN_X, STAGE_W, type Rect } from '../stage.ts';
import {
  runs,
  wallCell,
  wallColumns,
  wallRows,
  type ColumnId,
  type Run,
  type RowId,
} from '../talk-data.ts';

type Box = Rect & { h: number };

// ── Title and ending: the note ──────────────────────────────────────────────
export const NOTE_TITLE: Box = { x: 200, y: 190, w: 600, h: 720 };
export const TITLE_TEXT: Rect = { x: 940, y: 360, w: 884 };
export const NOTE_CENTER: Box = { x: 660, y: 170, w: 600, h: 720 };
/** The finished sheet, split in two halves side by side (readable from the room). */
export const END_SHEET: Box = { x: MARGIN_X, y: 40, w: CONTENT_W, h: 1000 };
/** With the closing line, the sheet moves left and gets smaller. */
export const CLOSE_SHEET: Box = { x: MARGIN_X, y: 40, w: 1120, h: 1000 };
export const CLOSING_TEXT: Rect = { x: 1290, y: 176, w: 534 };
export const QR_CODES: Box = { x: 1290, y: 560, w: 534, h: 340 };

// ── Compare and promises ────────────────────────────────────────────────────
const HALF_W = (CONTENT_W - 48) / 2;
export const LEFT_SHEET: Box = {
  x: MARGIN_X,
  y: CONTENT_TOP,
  w: HALF_W,
  h: CONTENT_BOTTOM - CONTENT_TOP,
};
export const RIGHT_SHEET: Box = { ...LEFT_SHEET, x: MARGIN_X + HALF_W + 48 };

/** The three promise cards stack over the faded coach sheet, one per beat. */
export function promiseCard(i: number): Box {
  const h = 264;
  const gap = (RIGHT_SHEET.h - 3 * h) / 2;
  return { x: RIGHT_SHEET.x, y: CONTENT_TOP + i * (h + gap), w: RIGHT_SHEET.w, h };
}

// ── Chat window (revision 2, stage 2) ──────────────────────────────────────

/** The chat window takes the place of the live app; the app shrinks into its input field. */
export const CHAT_WINDOW: Box = { x: 96, y: 40, w: 1728, h: 1000 };
/** Inside the window: header bar, the column of messages, the message area above the input. */
export const CHAT_HEADER_H = 88;
export const CHAT_COLUMN_W = 1200;
export const CHAT_VIEWPORT: Box = { x: 0, y: CHAT_HEADER_H, w: CHAT_WINDOW.w, h: 766 };
export const CHAT_INPUT_BOTTOM = 40;
/** Where the window grows from (the input field, in % of the window). */
export const CHAT_GROW_ORIGIN = '50% 68%';

// ── Prompt design: one prompt sheet (revision 2, stage 1) ──────────────────

/** Timeline across the top: Baseline · R1 · R2 · R3 · R3.1. */
export function timelineLabel(i: number): Box {
  const w = CONTENT_W / 5;
  return { x: MARGIN_X + i * w, y: CONTENT_TOP, w, h: 40 };
}
export function timelineDot(i: number): Box {
  const l = timelineLabel(i);
  return { x: l.x + l.w / 2 - 9, y: l.y + l.h + 10, w: 18, h: 18 };
}
export const TIMELINE_LINE: Box = {
  x: timelineLabel(0).x + timelineLabel(0).w / 2,
  y: timelineDot(0).y + 8,
  w: CONTENT_W - CONTENT_W / 5,
  h: 2,
};

/** Where the full prompt lies (top-anchored, centred) and where a zoomed passage is fitted. */
export const PROMPT_VIEW: Box = { x: MARGIN_X, y: 266, w: CONTENT_W, h: 636 };
/** The sheet is clipped to this band (full stage width, between timeline and marks). */
export const PROMPT_CLIP: Box = { x: 0, y: 258, w: STAGE_W, h: 652 };

/** The three promise marks, in a row below the sheet. */
export function promiseMark(i: number): Box {
  const w = 410;
  const gap = 24;
  const x0 = (STAGE_W - (3 * w + 2 * gap)) / 2;
  return { x: x0 + i * (w + gap), y: 936, w, h: 56 };
}

/** R2: the fact sheet lies next to the prompt; the test note takes its place later. */
export const FACT_SHEET: Box = { x: 1240, y: 300, w: 300, h: 340 };
export const TEST_NOTE: Rect = { x: 1240, y: 330, w: 580 };

// ── The wall: scenario × version matrix ─────────────────────────────────────
export const TILE_W = 152;
export const TILE_H = 64;
const PAIR_GAP = 6;
const COL_GAP = 14;
const LABEL_W = 264;
const HEADER_Y = 166;
const ROW_TOP = 236;
const ROW_STEP = 70;
const X_ROWS_GAP = 16;

const cellRuns = (column: ColumnId, row: RowId): Run[] =>
  runs.filter((r) => {
    const c = wallCell(r);
    return c.column === column && c.row === row;
  });

/** Columns with a scenario that ran twice are two tiles wide. */
const colWidth = (column: ColumnId) =>
  wallRows.some((row) => cellRuns(column, row).length > 1) ? 2 * TILE_W + PAIR_GAP : TILE_W;

const colX: Record<string, number> = {};
{
  let x = MARGIN_X + LABEL_W;
  for (const c of wallColumns) {
    colX[c.id] = x;
    x += colWidth(c.id) + COL_GAP;
  }
}

export function columnHeader(column: ColumnId): Box {
  return { x: colX[column]!, y: HEADER_Y, w: colWidth(column), h: 62 };
}

export function rowY(row: RowId): number {
  const i = wallRows.indexOf(row);
  return ROW_TOP + i * ROW_STEP + (row.startsWith('X') ? X_ROWS_GAP : 0);
}

export function rowLabel(row: RowId): Box {
  return { x: MARGIN_X, y: rowY(row), w: LABEL_W - 20, h: TILE_H };
}

/** Thin line between the S rows and the X rows. */
export const ROW_SEPARATOR: Box = {
  x: MARGIN_X,
  y: rowY('X1') - (ROW_STEP - TILE_H + X_ROWS_GAP) / 2 - 1,
  w: CONTENT_W,
  h: 2,
};

export const TOTALS_Y = rowY('X4') + ROW_STEP;
export function columnTotal(column: ColumnId): Box {
  return { x: colX[column]!, y: TOTALS_Y, w: colWidth(column), h: 48 };
}
export const TOTALS_LABEL: Box = { x: MARGIN_X, y: TOTALS_Y, w: LABEL_W - 20, h: 48 };

export function cellRect(column: ColumnId, row: RowId): Box {
  return { x: colX[column]!, y: rowY(row), w: colWidth(column), h: TILE_H };
}

export function tileRect(run: Run): Box {
  const { column, row } = wallCell(run);
  const inCell = cellRuns(column, row);
  const cell = cellRect(column, row);
  const k = inCell.indexOf(run);
  const x = inCell.length === 1 ? cell.x + (cell.w - TILE_W) / 2 : cell.x + k * (TILE_W + PAIR_GAP);
  return { x, y: cell.y, w: TILE_W, h: TILE_H };
}

/** Cells nobody tested: a faint dotted outline. */
export const emptyCells: { column: ColumnId; row: RowId }[] = wallColumns.flatMap((c) =>
  wallRows.filter((row) => cellRuns(c.id, row).length === 0).map((row) => ({ column: c.id, row })),
);

/** The whole S4 row, for the blind-spot band. */
export const S4_BAND: Box = {
  x: MARGIN_X - 12,
  y: rowY('S4') - 6,
  w: CONTENT_W + 24,
  h: TILE_H + 12,
};

export const X2_CARD: Rect = { x: 420, y: 300, w: 1080 };
/**
 * Peer test (revision 2, stage 4): the X2 card shrinks into this card with one bar. On P2
 * the card stays and one line grows below it.
 */
export const PEER_CARD: Box = { x: 300, y: 300, w: 1320, h: 330 };
export const PEER_DETAIL: Box = { x: 300, y: PEER_CARD.y + PEER_CARD.h + 28, w: 1320, h: 120 };

/** One column of tiles (rows S1–X4): the unit that spreads out and flips. */
export function wallColumnBox(column: ColumnId): Box {
  const y = rowY('S1');
  return { x: colX[column]!, y, w: colWidth(column), h: rowY('X4') + TILE_H - y };
}
export const wallColumnName = (column: ColumnId) => `wcol-${morphIdent(column)}`;

/** Morph name of a column header (the version card's timeline labels become them). */
export const columnName = (column: ColumnId) => `col-${morphIdent(column)}`;
export const totalName = (column: ColumnId) => `total-${morphIdent(column)}`;

// ── Limitations ─────────────────────────────────────────────────────────────

/**
 * The context card (revision 2, stage 3) is laid out in em: on the result beat it is the
 * same card at a smaller font size, so the morph only scales it (no text reflows).
 */
export const CONTEXT_EM = 44;
export const CONTEXT_EM_SMALL = 34;
const CONTEXT_W_EM = 26;
const CONTEXT_H_EM = 11;
const contextCard = (em: number, y: number): Box => ({
  x: (STAGE_W - CONTEXT_W_EM * em) / 2,
  y,
  w: CONTEXT_W_EM * em,
  h: CONTEXT_H_EM * em,
});
/** L1: the context card alone, below the S4 row (the red row stays in view). */
export const CONTEXT_CARD: Box = contextCard(
  CONTEXT_EM,
  CONTENT_BOTTOM - CONTEXT_H_EM * CONTEXT_EM,
);
/** L2: moved up and smaller, the two answers below it. */
export const CONTEXT_CARD_SMALL: Box = contextCard(CONTEXT_EM_SMALL, CONTENT_TOP);
const RESULT_Y = CONTEXT_CARD_SMALL.y + CONTEXT_CARD_SMALL.h + 32;

export const HAIKU_CARD: Box = {
  x: MARGIN_X,
  y: RESULT_Y,
  w: HALF_W,
  h: CONTENT_BOTTOM - RESULT_Y,
};
export const GEMINI_CARD: Box = { ...HAIKU_CARD, x: RIGHT_SHEET.x };
export function limitCard(i: number): Box {
  const w = (CONTENT_W - 2 * 48) / 3;
  return { x: MARGIN_X + i * (w + 48), y: 232, w, h: 680 };
}
