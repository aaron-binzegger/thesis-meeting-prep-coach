import { useCallback, type CSSProperties, type RefObject } from 'react';
import { APP, measureNotesField } from './demo.ts';
import { useMotionMode } from './motion.ts';
import { Inert } from './Obj.tsx';
import styles from './scene.module.css';

/** The live app, as the normal app runs it. Persona via `?persona=` (spec 6.8). */
const DEMO_FRAMES = [
  { ref: 'luca', path: '#/meeting/1/setup?persona=luca', title: 'Live demo: Luca, kick-off' },
  { ref: 'mia', path: '#/meeting/2/setup?persona=mia', title: 'Live demo: Mia, meeting 2' },
] as const;

/** Keys that still move the talk while the focus is inside the live app (clicker keys). */
const FRAME_KEYS = new Set(['PageDown', 'PageUp', 'Escape']);

/**
 * The live demo. It stays mounted for the whole talk (hidden outside the demo beats) so it
 * loads before it is needed and keeps its state when the talk steps back into it. It runs in
 * an iframe of the same build: its own in-memory session, no way to disturb the talk.
 * While shown, it is flat, untransformed and fully interactive.
 */
export function DemoLayer({
  shown,
  warm,
  current,
  fit,
  resetKey,
  onFrameKey,
  lucaRef,
}: {
  shown: boolean;
  /**
   * Next to the demo beats the app stays painted but invisible, so the morph into the
   * demo does not wait for its first paint.
   */
  warm: boolean;
  current: string | undefined;
  /** Stage-to-screen scale: the iframe is counter-scaled so the app renders at 1:1. */
  fit: number;
  /** Changes when the talk returns to the title, so every run starts fresh. */
  resetKey: number;
  onFrameKey: (key: string) => void;
  lucaRef: RefObject<HTMLIFrameElement>;
}) {
  const motion = useMotionMode();
  const shownRef = current ?? 'luca';

  const bridgeKeys = useCallback(
    (frame: HTMLIFrameElement | null) => {
      const win = frame?.contentWindow;
      if (!win) return;
      win.addEventListener('keydown', (event: KeyboardEvent) => {
        if (!FRAME_KEYS.has(event.key)) return;
        event.preventDefault();
        onFrameKey(event.key);
      });
    },
    [onFrameKey],
  );

  const frameStyle: CSSProperties = {
    width: APP.w * fit,
    height: APP.h * fit,
    transform: `scale(${1 / fit})`,
  };

  return (
    <div
      className={styles.app}
      style={{
        left: APP.x,
        top: APP.y,
        width: APP.w,
        height: APP.h,
        visibility: shown || warm ? 'visible' : 'hidden',
        opacity: shown ? 1 : 0,
        // Without it the browser skips painting an invisible layer.
        willChange: !shown && warm ? 'opacity' : undefined,
        pointerEvents: shown ? undefined : 'none',
        ...(shown && motion !== 'reduce' ? ({ '--morph-name': 'app' } as CSSProperties) : {}),
      }}
      data-morph={shown ? 'app' : undefined}
      data-morph-group="app"
      data-shown={shown}
    >
      {DEMO_FRAMES.map((frame) => {
        const visible = frame.ref === shownRef;
        return (
          <Inert
            key={`${frame.ref}-${resetKey}`}
            active={!(shown && visible)}
            className={styles.appLayer}
            style={{ visibility: visible ? 'inherit' : 'hidden' }}
          >
            <iframe
              ref={frame.ref === 'luca' ? lucaRef : undefined}
              className={styles.frame}
              style={frameStyle}
              src={`${import.meta.env.BASE_URL}${frame.path}`}
              title={frame.title}
              data-demo={frame.ref}
              onLoad={(event) => {
                bridgeKeys(event.currentTarget);
                // Scroll Luca's notes field into view now, not in the middle of the morph.
                if (frame.ref === 'luca') measureNotesField(event.currentTarget, fit);
              }}
            />
          </Inert>
        );
      })}
    </div>
  );
}
