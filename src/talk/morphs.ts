/**
 * The morph chain (talk spec revision 1, section 3): extra choreography for single
 * transitions, on top of the default morph of every named object. Each function returns
 * CSS for the View Transition pseudo-elements of just that transition.
 */
import { APP } from './scene/demo.ts';
import { zoomOutCss } from './scene/promptSheet.ts';
import { CHAT_GROW_ORIGIN, totalName, wallColumnName } from './scene/layout.ts';
import type { Rect } from './stage.ts';
import { promptVersionOf } from './beats.ts';
import type { Beat } from './talk-content.ts';
import { versionOrder, versionSnippets, wallColumns, type PromiseChecks } from './talk-data.ts';

/** Half a flip: the old face folds away, then the new face unfolds (flat, no 3D). */
const FLIP_HALF_MS = 280;
/** Stagger between groups (columns, marks). */
const STAGGER_MS = 110;

const flip = (name: string, delay: number) => `
::view-transition-old(${name}) { animation: morph-flip-out ${FLIP_HALF_MS}ms var(--morph-ease) ${delay}ms both; mix-blend-mode: normal; }
::view-transition-new(${name}) { animation: morph-flip-in ${FLIP_HALF_MS}ms var(--morph-ease) ${delay + FLIP_HALF_MS}ms both; mix-blend-mode: normal; }`;

/** The same flip around the vertical axis (a column of tiles turns over). */
const flipX = (name: string, delay: number) => `
::view-transition-old(${name}) { animation: morph-flipx-out ${FLIP_HALF_MS}ms var(--morph-ease) ${delay}ms both; mix-blend-mode: normal; }
::view-transition-new(${name}) { animation: morph-flipx-in ${FLIP_HALF_MS}ms var(--morph-ease) ${delay + FLIP_HALF_MS}ms both; mix-blend-mode: normal; }`;

const enter = (name: string, keyframes: string, delay: number, origin?: string) => `
::view-transition-new(${name}) { animation: ${keyframes} var(--morph-ms) var(--morph-ease) ${delay}ms both;${origin ? ` transform-origin: ${origin};` : ''} }`;

const delayAll = (name: string, delay: number) => `
::view-transition-group(${name}), ::view-transition-old(${name}), ::view-transition-new(${name}) { animation-delay: ${delay}ms; }`;

const pct = (v: number) => `${Math.round(v * 1000) / 10}%`;

const checksOf = (beat: Beat): PromiseChecks | undefined =>
  versionSnippets[versionOrder.indexOf(promptVersionOf(beat))]?.promises;

export function transitionCss(from: Beat, to: Beat, ctx: { noteField: Rect | null }): string {
  const css: string[] = [];

  // Title → demo: the note lands on the notes field, the app grows around it.
  if (from.id === 'title' && to.station === 'demo') {
    const f = ctx.noteField;
    const origin = f
      ? `${pct((f.x + f.w / 2 - APP.x) / APP.w)} ${pct((f.y + (f.h ?? 0) / 2 - APP.y) / APP.h)}`
      : '30% 90%';
    css.push(enter('app', 'morph-grow', 220, origin));
    css.push('::view-transition-group(note) { z-index: 2; }');
  }

  // Demo → chat (revision 2, stage 2): the app shrinks into the input field, the chat
  // window grows around it.
  if (from.station === 'demo' && to.station === 'chat') {
    css.push(enter('chat', 'morph-grow', 220, CHAT_GROW_ORIGIN));
    css.push('::view-transition-group(app) { z-index: 2; }');
  }

  // Chat: on send, the input field shrinks to one line; its box stretches, nothing overflows.
  if (
    from.station === 'chat' &&
    to.station === 'chat' &&
    (from.ref === 'input') !== (to.ref === 'input')
  ) {
    css.push(`
::view-transition-old(chat-input), ::view-transition-new(chat-input) { height: 100%; }`);
  }

  // Versions: the promise marks that change flip, one after the other.
  if (to.station === 'versions') {
    const a = from.station === 'versions' ? checksOf(from) : undefined;
    const b = checksOf(to);
    if (a && b) {
      (['rules', 'decisions', 'notes'] as const).forEach((key, i) => {
        if (a[key] !== b[key]) css.push(flip(`promise-${i + 1}`, 200 + i * STAGGER_MS));
      });
    }
  }

  // Prompt sheet, from a zoom to another version: the passage shrinks back into the sheet.
  if (
    from.station === 'versions' &&
    to.station === 'versions' &&
    from.zoom &&
    promptVersionOf(from) !== promptVersionOf(to)
  ) {
    css.push(zoomOutCss({ version: promptVersionOf(from), zoom: from.zoom }, promptVersionOf(to)));
  }

  // Baseline ↔ R1: the sheet changes scale a lot. The old text leaves before the new comes,
  // so neither snapshot is seen blown up.
  if (
    from.station === 'versions' &&
    to.station === 'versions' &&
    (promptVersionOf(from) === 'baseline') !== (promptVersionOf(to) === 'baseline')
  ) {
    css.push(`
::view-transition-old(card) { animation-name: morph-out-early; mix-blend-mode: normal; }
::view-transition-new(card) { animation-name: morph-in-late; mix-blend-mode: normal; }`);
  }

  // Card → tile → 39 tiles: the columns of tiles grow out of the card's tile, nearest first.
  if (from.station === 'versions' && to.id === 'wall-turn') {
    const origin = wallColumns.findIndex((c) => c.id === 'R3.1');
    wallColumns.forEach((c, i) => {
      const name = wallColumnName(c.id);
      css.push(delayAll(name, Math.abs(i - origin) * 60));
      // The ghost's old snapshot is empty: skip it; the column unrolls inside its box.
      css.push(`::view-transition-old(${name}) { display: none; }
::view-transition-group(${name}) { overflow: clip; }
::view-transition-new(${name}) { animation-name: morph-fade-in; mix-blend-mode: normal; }`);
    });
  }

  // Wall: the tiles flip to Pass / Fail column by column, left to right.
  if (
    from.station === 'wall' &&
    to.station === 'wall' &&
    (from.id === 'wall-turn') !== (to.id === 'wall-turn')
  ) {
    const forward = from.id === 'wall-turn';
    wallColumns.forEach((c, i) =>
      css.push(flipX(wallColumnName(c.id), forward ? i * STAGGER_MS : 0)),
    );
    if (forward) {
      wallColumns.forEach((c, i) =>
        css.push(enter(totalName(c.id), 'morph-fade-in', i * STAGGER_MS + FLIP_HALF_MS)),
      );
    }
  }

  // Peer test (revision 2, stage 4): the X2 card shrinks into the peer test card (its
  // content swaps without overlap), then the bar grows from the left.
  if ((from.ref === 'x2') !== (to.ref === 'x2') && (from.ref === 'peer' || to.ref === 'peer')) {
    css.push(`
::view-transition-old(x2card) { animation-name: morph-out-early; mix-blend-mode: normal; }
::view-transition-new(x2card) { animation-name: morph-in-late; mix-blend-mode: normal; }`);
  }
  if (to.ref === 'peer' && from.ref !== 'peer' && from.ref !== 'peer-detail') {
    css.push(enter('peer-bar', 'morph-grow-x', 320, 'left center'));
  }
  // P2: the one detail line grows down out of the card.
  if (from.ref === 'peer' && to.ref === 'peer-detail') {
    css.push(enter('peer-detail', 'morph-flip-in', 120, 'top center'));
  }

  // Limitation 1 (revision 2, stage 3): the context card grows out of the row label "S4";
  // the line from the doubt to the decision comes once the card is there.
  if (from.id === 'limit-row' && to.id === 'limit-context') {
    css.push(enter('blind-link', 'morph-fade-in', 420));
  }

  // Ending: everything collapses into the note, then the note is there.
  if (to.id === 'ending-note' && from.station !== 'ending') {
    css.push(enter('note', 'morph-grow', 260, 'center'));
  }

  return css.join('\n');
}

/**
 * Groups of objects that carry their morph names in this transition. The wall's columns
 * only when the wall is built or flipped; the live app only when it grows or shrinks (between
 * Luca and Mia it simply cross-fades).
 */
export function transitionGroups(from: Beat, to: Beat): string[] {
  const groups: string[] = [];
  if (from.id === 'wall-turn' || to.id === 'wall-turn') groups.push('wcol');
  if ((from.station === 'demo') !== (to.station === 'demo')) groups.push('app');
  return groups;
}
