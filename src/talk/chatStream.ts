import { useSyncExternalStore } from 'react';
import { indexOf } from './beats.ts';
import { MORPH_MS } from './morph.ts';
import { chatReplay } from './talk-content.ts';

/**
 * The streamed answer of the chat window (talk spec revision 2, stage 2, section 5:
 * "robust on stage"). While the answer streams, a click completes it instead of moving on,
 * so a quick double click can never skip the three topics.
 *
 * Both windows (talk and presenter) keep this state: `useTalkSync` reports every beat
 * change and passes "the stream is done" from one window to the other.
 */

/** The beat on which the answer streams (C1). */
export const STREAM_BEAT = indexOf('chat', 'stream');

/** Longer than this after entering the beat, the stream is over in any case. */
const STREAM_LIMIT_MS = MORPH_MS + chatReplay.streamMs + 1500;

interface StreamState {
  index: number;
  done: boolean;
  since: number;
}

let state: StreamState = { index: -1, done: true, since: 0 };
const listeners = new Set<() => void>();
const finishListeners = new Set<(index: number) => void>();

const now = () => (typeof performance === 'undefined' ? Date.now() : performance.now());

function set(next: StreamState) {
  state = next;
  listeners.forEach((l) => l());
}

/**
 * A window moved to beat `index`. The answer streams only when the talk steps forward
 * onto the stream beat; coming back to it (or opening it directly) shows the whole answer.
 */
export function enterBeat(index: number, from: number | undefined): void {
  if (index === state.index) return;
  set({ index, done: !(index === STREAM_BEAT && from === index - 1), since: now() });
}

function settle(index: number, local: boolean): void {
  if (state.index !== index || state.done) return;
  set({ ...state, done: true });
  if (local) finishListeners.forEach((l) => l(index));
}

/** The answer is complete (streamed to the end, completed by a click, or not streamed). */
export function finishStream(index: number): void {
  settle(index, true);
}

/** The other window reports the stream as done. */
export function streamDoneElsewhere(index: number): void {
  settle(index, false);
}

/** Called with the beat whenever this window finishes the stream (to tell the other window). */
export function onStreamFinished(listener: (index: number) => void): () => void {
  finishListeners.add(listener);
  return () => finishListeners.delete(listener);
}

/**
 * The "next" click on beat `index`: true when it only completes the stream (the talk
 * stays on the beat).
 */
export function holdNext(index: number): boolean {
  if (index !== STREAM_BEAT || state.index !== index || state.done) return false;
  if (now() - state.since > STREAM_LIMIT_MS) return false;
  finishStream(index);
  return true;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** False only while the answer on beat `index` still has to stream. */
export function useStreamDone(index: number): boolean {
  return useSyncExternalStore(
    subscribe,
    () => state.index !== index || state.done,
    () => true,
  );
}
