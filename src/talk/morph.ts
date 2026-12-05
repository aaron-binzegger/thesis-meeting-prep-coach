/**
 * The morph between two beats, done by the browser: a same-document View Transition.
 *
 * Every object on the stage that lives on in the next beat carries the same morph name in
 * both layouts (`view-transition-name`). The browser snapshots the old layout, we render
 * the new one, and the browser moves, resizes and cross-fades each named object from its
 * old box to its new box. Unnamed things simply cross-fade. All of it runs as transform /
 * opacity animations on snapshots, so the live DOM does not animate at all.
 *
 * Without View Transitions (jsdom, old browsers) the beat just switches.
 */

export type Motion = 'full' | 'reduce' | 'none';

/** One duration and one easing curve for the whole talk (see talk-morph.css). */
export const MORPH_MS = 700;

/** A camera move on the prompt sheet: same duration and curve as a morph. */
export const CAMERA_MS = MORPH_MS;
/** The fact sheet crumples and drops off: noticeably slower (revision 2, section 5). */
export const FACT_DROP_MS = 1100;

/** A valid CSS ident for a morph name: "R3.1-S2" → "R3_1-S2". */
export function morphIdent(raw: string): string {
  return raw.replace(/[^A-Za-z0-9_-]/g, '_');
}

export interface MorphOptions {
  motion: Motion;
  /** Beat ids, exposed as html[data-morph="from>to"] for transition-specific CSS. */
  from: string;
  to: string;
  /** Extra CSS for just this transition (staggers, flips, entries). */
  css?: string;
  /**
   * Object groups that carry their names in this transition only (see Obj `group`).
   * Many named objects that do not move would only cost frames.
   */
  groups?: string[];
}

let styleEl: HTMLStyleElement | null = null;
let currentId = 0;

function extraStyle(): HTMLStyleElement {
  if (!styleEl || !styleEl.isConnected) {
    styleEl = document.createElement('style');
    styleEl.dataset.talkMorph = '';
    document.head.appendChild(styleEl);
  }
  return styleEl;
}

/** True while a morph runs (tests and the frame-rate script read it). */
export function isMorphing(): boolean {
  return document.documentElement.hasAttribute('data-morph');
}

/**
 * Runs `update` (which must render the new beat synchronously, e.g. with flushSync)
 * inside a View Transition. Returns a promise that settles when the morph is over.
 */
export function runMorph(update: () => void, options: MorphOptions): Promise<void> {
  const supported = typeof document.startViewTransition === 'function';
  if (options.motion === 'none' || !supported) {
    update();
    return Promise.resolve();
  }
  const id = ++currentId;
  const root = document.documentElement;
  root.dataset.morph = `${options.from}>${options.to}`;
  root.dataset.morphMotion = options.motion;
  root.dataset.morphGroups = options.motion === 'full' ? (options.groups ?? []).join(' ') : '';
  extraStyle().textContent = options.motion === 'full' ? (options.css ?? '') : '';

  const transition = document.startViewTransition(update);
  // Snapshots taken, the animation runs from here (the frame-rate script measures from it).
  void transition.ready.then(
    () => id === currentId && (root.dataset.morphRunning = ''),
    () => {},
  );
  const done = () => {
    if (id !== currentId) return;
    delete root.dataset.morph;
    delete root.dataset.morphRunning;
    delete root.dataset.morphMotion;
    delete root.dataset.morphGroups;
    extraStyle().textContent = '';
  };
  return transition.finished.then(done, done);
}

/**
 * A step that the live page animates itself (CSS transitions on the prompt sheet: the
 * camera zooms, the fact sheet drops) instead of a View Transition. Marks the page like a
 * morph for `ms`, so the frame-rate script measures it the same way.
 */
export function runCamera(
  update: () => void,
  options: Pick<MorphOptions, 'from' | 'to'> & { ms: number },
): Promise<void> {
  const id = ++currentId;
  const root = document.documentElement;
  root.dataset.morph = `${options.from}>${options.to}`;
  root.dataset.morphMotion = 'full';
  update();
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      if (id === currentId) root.dataset.morphRunning = '';
      window.setTimeout(() => {
        if (id === currentId) {
          delete root.dataset.morph;
          delete root.dataset.morphRunning;
          delete root.dataset.morphMotion;
        }
        resolve();
      }, options.ms);
    });
  });
}
