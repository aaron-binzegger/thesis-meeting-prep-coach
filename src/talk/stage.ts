/**
 * The stage: every beat is one flat 1920 × 1080 layout. Sizes are stage pixels; the stage
 * is scaled once to the screen (letterboxed) and never animated as a whole.
 *
 * One grid for all beats (talk spec revision 1): the same safe margins, the heading always
 * in the same place, one type scale.
 */
export const STAGE_W = 1920;
export const STAGE_H = 1080;

/** Safe margins. */
export const MARGIN_X = 96;
export const CONTENT_TOP = 176;
export const CONTENT_BOTTOM = 1008;
export const CONTENT_W = STAGE_W - 2 * MARGIN_X;

export interface Rect {
  x: number;
  y: number;
  w: number;
  /** Leave out to let the object take the height of its content. */
  h?: number;
}

/** Where the heading of every beat sits. */
export const HEADING: Rect = { x: MARGIN_X, y: 56, w: CONTENT_W, h: 96 };

/** A w × h box centred in `r`. */
export function centerIn(r: Rect & { h: number }, w: number, h: number): Rect & { h: number } {
  return { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h };
}
