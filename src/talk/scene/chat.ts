import type { Beat } from '../talk-content.ts';

/** C1 ↔ C2: the window scrolls (CSS transition on transform) to the topics. */
export const CHAT_SCROLL_MS = 900;
/** Then the three red markers, one after the other. */
export const MARK_STAGGER_MS = 220;
export const MARK_MS = 420;
/** The whole C1 → C2 step, as the frame-rate script measures it. */
export const CHAT_TOPICS_MS = CHAT_SCROLL_MS + 2 * MARK_STAGGER_MS + MARK_MS;

/** Stream ↔ topics: the live window scrolls and marks by itself, no morph. */
export function isChatScroll(from: Beat, to: Beat): boolean {
  const refs = new Set([from.ref, to.ref]);
  return (
    from.station === 'chat' && to.station === 'chat' && refs.has('stream') && refs.has('topics')
  );
}
