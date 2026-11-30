import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BEAT_COUNT, getBeat, stationView } from './beats.ts';
import {
  beatCameras,
  cameraTransform,
  easeInOutCubic,
  flightDuration,
  interpolateCamera,
  PERSPECTIVE,
  STAGE_H,
  STAGE_W,
  type Camera,
} from './camera.ts';
import { CompareStation } from './stations/CompareStation.tsx';
import { DemoStation } from './stations/DemoStation.tsx';
import { LimitationsStation } from './stations/LimitationsStation.tsx';
import { NoteStation } from './stations/NoteStation.tsx';
import { PromisesStation } from './stations/PromisesStation.tsx';
import { VersionsStation } from './stations/VersionsStation.tsx';
import { WallStation } from './stations/WallStation.tsx';
import { labels } from './talk-content.ts';
import { isTypingTarget, navKey, useTalkSync } from './useTalkSync.ts';
import styles from './Talk.module.css';

export type Motion = 'full' | 'reduce' | 'none';

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const FADE_MS = 240;

/** full = camera flights; reduce = cross-fades (prefers-reduced-motion); none = export. */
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

const sameCamera = (a: Camera, b: Camera) =>
  a.x === b.x && a.y === b.y && a.z === b.z && a.zoom === b.zoom && a.rx === b.rx && a.rz === b.rz;

/**
 * Talk mode (talk spec): one 2.5D canvas, a camera that glides from station to station,
 * and the live demo as one of the stations. Keys: → / Space / Page Down next,
 * ← / Page Up back, Home title, P presenter view, F full screen, B black screen.
 */
export default function TalkPage() {
  const nav = useTalkSync();
  const { beat } = nav;
  const motion = useMotion();
  const fit = useFit();
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const camRef = useRef<Camera>(beatCameras[beat]!);
  const fitRef = useRef(fit);
  const [black, setBlack] = useState(false);
  const [ready, setReady] = useState(false);

  // What the stations show. With reduced motion it switches while the view is faded out.
  const [shownBeat, setShownBeat] = useState(beat);
  const instant = motion !== 'reduce' || sameCamera(beatCameras[beat]!, beatCameras[shownBeat]!);
  if (instant && shownBeat !== beat) setShownBeat(beat);

  // Every return to the title starts the live demo fresh (rehearsals).
  const [resetKey, setResetKey] = useState(0);
  const [lastBeat, setLastBeat] = useState(beat);
  if (lastBeat !== beat) {
    setLastBeat(beat);
    if (beat === 0) setResetKey((k) => k + 1);
  }

  const applyCamera = useCallback((c: Camera) => {
    camRef.current = c;
    if (worldRef.current) worldRef.current.style.transform = cameraTransform(c, fitRef.current);
  }, []);

  useLayoutEffect(() => {
    fitRef.current = fit;
    applyCamera(camRef.current);
  }, [fit, applyCamera]);

  // The camera: one continuous flight to the beat's position, no cuts.
  useEffect(() => {
    const target = beatCameras[beat]!;
    const from = { ...camRef.current };
    if (sameCamera(from, target)) return;
    if (motion === 'none') {
      applyCamera(target);
      return;
    }
    if (motion === 'reduce') {
      const viewport = viewportRef.current;
      viewport?.setAttribute('data-fading', 'true');
      const timer = window.setTimeout(() => {
        applyCamera(target);
        setShownBeat(beat);
        viewport?.setAttribute('data-fading', 'false');
      }, FADE_MS);
      return () => window.clearTimeout(timer);
    }
    const duration = flightDuration(from, target);
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      applyCamera(interpolateCamera(from, target, easeInOutCubic(t)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [beat, motion, applyCamera]);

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

  return (
    <div
      ref={rootRef}
      className={styles.root}
      tabIndex={-1}
      data-motion={motion}
      data-beat={beat}
      data-beat-id={current.id}
      data-beat-count={BEAT_COUNT}
      data-talk-ready={ready}
    >
      <p className={styles.srOnly} aria-live="polite">
        {`${beat + 1} of ${BEAT_COUNT}: ${current.title}`}
      </p>
      <div
        ref={viewportRef}
        className={styles.viewport}
        style={{ perspective: `${PERSPECTIVE * fit}px` }}
        data-fading="false"
      >
        <main className={styles.world} ref={worldRef}>
          <NoteStation
            title={stationView('title', shownBeat)}
            ending={stationView('ending', shownBeat)}
          />
          <DemoStation
            view={stationView('demo', shownBeat)}
            fit={fit}
            resetKey={resetKey}
            onFrameKey={onFrameKey}
          />
          <CompareStation view={stationView('compare', shownBeat)} />
          <PromisesStation view={stationView('promises', shownBeat)} />
          <VersionsStation view={stationView('versions', shownBeat)} />
          <WallStation view={stationView('wall', shownBeat)} />
          <LimitationsStation view={stationView('limitations', shownBeat)} />
        </main>
      </div>
      <div className={styles.black} data-on={black} aria-hidden="true" />
    </div>
  );
}
