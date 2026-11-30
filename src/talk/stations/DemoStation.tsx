import { useCallback, type CSSProperties } from 'react';
import type { StationView } from '../beats.ts';
import { Inert, Station } from './shared.tsx';
import styles from './DemoStation.module.css';

/** Size of the app sheet on the stage (stage pixels). */
const SHEET_W = 1800;
const SHEET_H = 1000;

/** The live app, as the normal app runs it. Persona via `?persona=` (spec 6.8). */
const DEMO_FRAMES = [
  { ref: 'luca', path: '#/meeting/1/setup?persona=luca', title: 'Live demo: Luca, kick-off' },
  { ref: 'mia', path: '#/meeting/2/setup?persona=mia', title: 'Live demo: Mia, meeting 2' },
] as const;

/** Keys that still move the talk while the focus is inside the live app (clicker keys). */
const FRAME_KEYS = new Set(['PageDown', 'PageUp', 'Escape']);

/**
 * Station 1: the real app lies on the desk like a sheet, rises and faces the camera.
 * While its beat is on, it is flat, full-size and fully interactive. It runs in an iframe
 * of the same build, so the demo has its own in-memory session and cannot disturb the talk.
 */
export function DemoStation({
  view,
  fit,
  resetKey,
  onFrameKey,
}: {
  view: StationView;
  /** Stage-to-screen scale: the iframe is counter-scaled so the app renders at 1:1. */
  fit: number;
  /** Changes when the talk returns to the title, so every run starts fresh. */
  resetKey: number;
  onFrameKey: (key: string) => void;
}) {
  const active = view.status === 'active';
  const shownRef = view.status === 'after' ? 'mia' : (view.current ?? 'luca');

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
    width: SHEET_W * fit,
    height: SHEET_H * fit,
    transform: `scale(${1 / fit})`,
  };

  return (
    <Station id="demo" view={view} label="Live demo">
      <div className={styles.sheet} data-active={active}>
        {DEMO_FRAMES.map((frame) => {
          const shown = frame.ref === shownRef;
          return (
            <Inert
              key={`${frame.ref}-${resetKey}`}
              active={!(active && shown)}
              className={styles.layer}
              style={{ opacity: shown ? 1 : 0 }}
            >
              <iframe
                className={styles.frame}
                style={frameStyle}
                src={`${import.meta.env.BASE_URL}${frame.path}`}
                title={frame.title}
                data-demo={frame.ref}
                onLoad={(event) => bridgeKeys(event.currentTarget)}
              />
            </Inert>
          );
        })}
      </div>
    </Station>
  );
}
