import type { Rect } from '../stage.ts';

/** The live app on the stage (stage pixels). */
export const APP: Rect & { h: number } = { x: 96, y: 40, w: 1728, h: 1000 };

/**
 * Where Luca's notes field sits on the stage, after scrolling it into view.
 * The crumpled note of the title flattens into exactly this box.
 */
export function measureNotesField(frame: HTMLIFrameElement | null, fit: number): Rect | null {
  try {
    const win = frame?.contentWindow;
    const field = win?.document.querySelector('textarea');
    if (!win || !field) return null;
    const box = field.getBoundingClientRect();
    if (box.height === 0) return null;
    const bottom = box.bottom + win.scrollY + 48;
    if (bottom > win.innerHeight) win.scrollTo(0, bottom - win.innerHeight);
    const r = field.getBoundingClientRect();
    const top = Math.max(0, r.top / fit);
    const h = Math.min(APP.h - top, r.height / fit);
    return { x: APP.x + r.left / fit, y: APP.y + top, w: r.width / fit, h };
  } catch {
    return null;
  }
}
