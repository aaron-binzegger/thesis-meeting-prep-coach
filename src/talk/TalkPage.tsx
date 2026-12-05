import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { BEAT_COUNT, getBeat, isCameraMove } from './beats.ts';
import { CAMERA_MS, FACT_DROP_MS, runCamera, runMorph, type Motion } from './morph.ts';
import { transitionCss, transitionGroups } from './morphs.ts';
import { CHAT_TOPICS_MS, isChatScroll } from './scene/chat.ts';
import { measureNotesField } from './scene/demo.ts';
import { DemoLayer } from './scene/DemoLayer.tsx';
import { MotionContext } from './scene/motion.ts';
import { Scene } from './scene/Scene.tsx';
import { STAGE_H, STAGE_W, type Rect } from './stage.ts';
import { labels } from './talk-content.ts';
import { isTypingTarget, navKey, useTalkSync } from './useTalkSync.ts';
import './talk-morph.css';
import styles from './Talk.module.css';

export type { Motion };

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

/** full = morphs; reduce = cross-fades (prefers-reduced-motion); none = export. */
function useMotion(): Motion {
  const [params] = useSearchParams();
  const forced = params.get('export') === '1' ? 'none' : params.get('motion');
  const [reduced, setReduced] = useState(
    () => typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_QUERY).matches,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(REDUCED_QUERY);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  if (forced === 'none' || forced === 'reduce' || forced === 'full') return forced;
  return reduced ? 'reduce' : 'full';
}

/** Scale of the 1920 × 1080 stage on this screen (letterboxed, never cropped). */
function useFit(): number {
  const measure = () => Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H) || 1;
  const [fit, setFit] = useState(measure);
  useEffect(() => {
    const onResize = () => setFit(measure());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return fit;
}

interface Shown {
  index: number;
  from: number | undefined;
  noteField: Rect | null;
}

/**
 * Talk mode (talk spec + revision 1): one flat stage, one layout per beat, and between
 * beats the same objects persist and morph. The live demo is one of the beats.
 * Keys: → / Space / Page Down next, ← / Page Up back, Home title, P presenter view,
 * F full screen, B black screen.
 */
export default function TalkPage() {
  const nav = useTalkSync();
  const { beat } = nav;
  const motion = useMotion();
  const fit = useFit();
  const rootRef = useRef<HTMLDivElement>(null);
  const lucaRef = useRef<HTMLIFrameElement>(null);
  const [black, setBlack] = useState(false);
  const [ready, setReady] = useState(false);

  // What the stage shows. It follows `beat` through a morph.
  const [shown, setShown] = useState<Shown>({ index: beat, from: undefined, noteField: null });

  // Every return to the title starts the live demo fresh (rehearsals).
  const [resetKey, setResetKey] = useState(0);
  const [lastBeat, setLastBeat] = useState(beat);
  if (lastBeat !== beat) {
    setLastBeat(beat);
    if (beat === 0) setResetKey((k) => k + 1);
  }

  // Morph the stage to the current beat.
  useEffect(() => {
    if (shown.index === beat) return;
    const fromIndex = shown.index;
    const from = getBeat(fromIndex);
    const to = getBeat(beat);
    const noteField =
      from.id === 'title' && to.station === 'demo' ? measureNotesField(lucaRef.current, fit) : null;
    const update = () => flushSync(() => setShown({ index: beat, from: fromIndex, noteField }));
    // Prompt sheet, same version: the live sheet zooms by itself (CSS), no morph needed.
    if (motion === 'full' && isCameraMove(from, to)) {
      const drop = to.ref === 'R2-drop' && from.ref === 'R2';
      void runCamera(update, { from: from.id, to: to.id, ms: drop ? FACT_DROP_MS : CAMERA_MS });
      return;
    }
    // Chat window, answer ↔ three topics: the live window scrolls and marks by itself.
    if (motion === 'full' && isChatScroll(from, to)) {
      void runCamera(update, { from: from.id, to: to.id, ms: CHAT_TOPICS_MS });
      return;
    }
    void runMorph(update, {
      motion,
      from: from.id,
      to: to.id,
      css: transitionCss(from, to, { noteField }),
      groups: transitionGroups(from, to),
    });
  }, [beat, motion, shown.index, fit]);

  // Leaving the live demo hands the keyboard back to the talk.
  useEffect(() => {
    if (document.activeElement instanceof HTMLIFrameElement) rootRef.current?.focus();
  }, [beat]);

  const handleKey = useCallback(
    (key: string, target: EventTarget | null, prevent: () => void) => {
      const lower = key.toLowerCase();
      if (lower === 'b' || key === '.') {
        setBlack((on) => !on);
        return;
      }
      if (lower === 'p') {
        window.open('#/talk/presenter', 'talk-presenter', 'popup,width=1280,height=800');
        return;
      }
      if (lower === 'f') {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen?.();
        return;
      }
      if (key === 'Escape') {
        rootRef.current?.focus();
        return;
      }
      const action = navKey(key);
      if (!action) return;
      if (isTypingTarget(target) && key !== 'PageDown' && key !== 'PageUp') return;
      prevent();
      nav[action]();
    },
    [nav],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      handleKey(event.key, event.target, () => event.preventDefault());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleKey]);

  const onFrameKey = useCallback((key: string) => handleKey(key, null, () => {}), [handleKey]);

  useEffect(() => {
    const previous = document.title;
    document.title = `Talk – ${labels.projectName}`;
    rootRef.current?.focus();
    let cancelled = false;
    void (document.fonts?.ready ?? Promise.resolve()).then(() =>
      requestAnimationFrame(() => requestAnimationFrame(() => !cancelled && setReady(true))),
    );
    return () => {
      cancelled = true;
      document.title = previous;
    };
  }, []);

  const current = getBeat(beat);
  const shownBeat = getBeat(shown.index);
  const stageStyle = {
    width: STAGE_W,
    height: STAGE_H,
    transform: `translate(-50%, -50%) scale(${fit})`,
  };

  return (
    <div
      ref={rootRef}
      className={styles.root}
      tabIndex={-1}
      data-motion={motion}
      data-beat={beat}
      data-beat-id={current.id}
      data-shown-beat={shown.index}
      data-beat-count={BEAT_COUNT}
      data-talk-ready={ready}
    >
      <p className={styles.srOnly} aria-live="polite">
        {`${beat + 1} of ${BEAT_COUNT}: ${current.title}`}
      </p>
      <MotionContext.Provider value={motion}>
        <div className={styles.stage} style={stageStyle}>
          <DemoLayer
            shown={shownBeat.station === 'demo'}
            warm={
              shownBeat.station === 'title' ||
              (shownBeat.station === 'chat' && shownBeat.ref === 'input')
            }
            current={shownBeat.station === 'demo' ? shownBeat.ref : undefined}
            fit={fit}
            resetKey={resetKey}
            onFrameKey={onFrameKey}
            lucaRef={lucaRef}
          />
          <main className={styles.scene}>
            <Scene
              beat={shownBeat}
              index={shown.index}
              from={shown.from === undefined ? undefined : getBeat(shown.from)}
              noteField={shown.noteField}
            />
          </main>
        </div>
      </MotionContext.Provider>
      <div className={styles.black} data-on={black} aria-hidden="true" />
    </div>
  );
}
