import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BEAT_COUNT, clampBeat } from './beats.ts';
import { enterBeat, holdNext, onStreamFinished, streamDoneElsewhere } from './chatStream.ts';

const CHANNEL = 'thesis-meeting-prep-coach-talk';

type Message =
  { type: 'beat'; index: number } | { type: 'hello' } | { type: 'stream-done'; index: number };

/**
 * Current beat, shared by the talk window and the presenter window.
 * Both windows run on the same origin, so a BroadcastChannel keeps them in sync offline,
 * without a server. The beat also sits in the URL (`?beat=3`), so a reload keeps the place.
 */
export function useTalkSync() {
  const [params, setParams] = useSearchParams();
  const [beat, setBeat] = useState(() => clampBeat(Number(params.get('beat') ?? 0)));
  const channel = useRef<BroadcastChannel | null>(null);
  const beatRef = useRef(beat);

  useEffect(() => {
    beatRef.current = beat;
  }, [beat]);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(CHANNEL);
    channel.current = ch;
    ch.onmessage = (event: MessageEvent<Message>) => {
      const msg = event.data;
      if (msg.type === 'beat') {
        enterBeat(clampBeat(msg.index), beatRef.current);
        setBeat(clampBeat(msg.index));
      }
      if (msg.type === 'stream-done') streamDoneElsewhere(msg.index);
      // A window that just opened asks where we are.
      if (msg.type === 'hello') ch.postMessage({ type: 'beat', index: beatRef.current });
    };
    ch.postMessage({ type: 'hello' } satisfies Message);
    // The chat answer finished here: the other window may move on, too.
    const stopListening = onStreamFinished((index) =>
      ch.postMessage({ type: 'stream-done', index } satisfies Message),
    );
    return () => {
      stopListening();
      ch.close();
      channel.current = null;
    };
  }, []);

  // Keep the URL in step, without adding history entries.
  useEffect(() => {
    if (params.get('beat') === String(beat)) return;
    const next = new URLSearchParams(params);
    next.set('beat', String(beat));
    setParams(next, { replace: true });
  }, [beat, params, setParams]);

  const go = useCallback((index: number) => {
    const target = clampBeat(index);
    enterBeat(target, beatRef.current);
    beatRef.current = target;
    setBeat(target);
    channel.current?.postMessage({ type: 'beat', index: target } satisfies Message);
  }, []);

  // While the chat answer streams, "next" completes it instead (chatStream.ts).
  const next = useCallback(() => {
    if (holdNext(beatRef.current)) return;
    go(beatRef.current + 1);
  }, [go]);
  const prev = useCallback(() => go(beatRef.current - 1), [go]);
  const home = useCallback(() => go(0), [go]);
  const end = useCallback(() => go(BEAT_COUNT - 1), [go]);

  return { beat, go, next, prev, home, end };
}

export type TalkNav = ReturnType<typeof useTalkSync>;

/** Shared key map for the talk and presenter windows (keyboard and presentation clicker). */
export function navKey(key: string): 'next' | 'prev' | 'home' | 'end' | undefined {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
    case 'PageDown':
    case ' ':
    case 'Enter':
      return 'next';
    case 'ArrowLeft':
    case 'ArrowUp':
    case 'PageUp':
    case 'Backspace':
      return 'prev';
    case 'Home':
      return 'home';
    case 'End':
      return 'end';
    default:
      return undefined;
  }
}

/** True when the key press belongs to a form control or a button, not to the talk. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)
  );
}
