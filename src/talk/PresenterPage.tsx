import { ChevronLeft, ChevronRight, MonitorPlay, Pause, Play, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BEAT_COUNT, getBeat, sectionOf } from './beats.ts';
import { sections, TALK_SECONDS, type SectionId } from './talk-content.ts';
import { clockState, formatClock, type ClockState } from './clock.ts';
import { isTypingTarget, navKey, useTalkSync } from './useTalkSync.ts';
import styles from './Presenter.module.css';

const clockLabel: Record<ClockState, string> = {
  neutral: 'On time',
  warning: 'Last minute',
  over: 'Overtime',
};

/** Where each section should end on the 7:00 clock. */
const sectionEnds = sections.map((_, i) =>
  sections.slice(0, i + 1).reduce((sum, s) => sum + s.targetSeconds, 0),
);

const emptyTimes = () =>
  Object.fromEntries(sections.map((s) => [s.id, 0])) as Record<SectionId, number>;

/** The presenter's timer: a 7:00 countdown plus the time spent in each section. */
function useTalkTimer(section: SectionId) {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [perSection, setPerSection] = useState(emptyTimes);
  const last = useRef<number | null>(null);
  const sectionRef = useRef(section);

  useEffect(() => {
    sectionRef.current = section;
  }, [section]);

  useEffect(() => {
    if (!running) {
      last.current = null;
      return;
    }
    last.current = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const delta = (now - (last.current ?? now)) / 1000;
      last.current = now;
      setElapsed((e) => e + delta);
      setPerSection((p) => ({ ...p, [sectionRef.current]: p[sectionRef.current] + delta }));
    }, 250);
    return () => window.clearInterval(id);
  }, [running]);

  const reset = useCallback(() => {
    setRunning(false);
    setElapsed(0);
    setPerSection(emptyTimes());
  }, []);

  return { running, setRunning, elapsed, perSection, reset };
}

/**
 * Presenter view (talk spec section 4): runs in a second window on the laptop while the
 * projector shows the talk. Stays in sync with the talk window in both directions.
 */
export default function PresenterPage() {
  const nav = useTalkSync();
  const { beat } = nav;
  const current = getBeat(beat);
  const next = beat + 1 < BEAT_COUNT ? getBeat(beat + 1) : undefined;
  const timer = useTalkTimer(current.section);
  const { running, setRunning } = timer;
  const remaining = TALK_SECONDS - timer.elapsed;
  const state = clockState(remaining);

  // The countdown starts by itself with the first step away from the title.
  const [lastBeat, setLastBeat] = useState(beat);
  if (lastBeat !== beat) {
    setLastBeat(beat);
    if (!running && timer.elapsed === 0 && beat > 0) setRunning(true);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const action = navKey(event.key);
      if (!action) return;
      if (isTypingTarget(event.target) && event.key !== 'PageDown' && event.key !== 'PageUp')
        return;
      event.preventDefault();
      nav[action]();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav]);

  useEffect(() => {
    const previous = document.title;
    document.title = 'Presenter – Talk';
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <h1 className={styles.heading}>Presenter view</h1>
        <p className={styles.position}>
          Beat {beat + 1} of {BEAT_COUNT} · {sectionOf(current).title}
        </p>
        <button
          type="button"
          className={styles.ghost}
          onClick={() => window.open('#/talk', 'talk-main')}
        >
          <MonitorPlay size={20} aria-hidden="true" /> Open talk window
        </button>
      </header>

      <main className={styles.grid}>
        <div className={styles.main}>
          <section className={styles.now} aria-labelledby="now-title">
            <p className={styles.kicker}>Now</p>
            <h2 id="now-title" className={styles.beatTitle}>
              {current.title}
            </h2>
            <p className={styles.speaker} data-speaker={current.speaker}>
              Speaker: <strong>{current.speaker}</strong>
            </p>
            {current.cue && <p className={styles.cue}>Cue: “{current.cue}”</p>}
            {current.caption && <p className={styles.caption}>On screen: “{current.caption}”</p>}
            <div className={styles.notes} aria-label="Speaker notes">
              {current.notes.split('\n').map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </section>
          <table className={styles.table}>
            <caption className={styles.kicker}>Sections: target and actual</caption>
            <thead>
              <tr>
                <th scope="col">Section</th>
                <th scope="col">Target</th>
                <th scope="col">Actual</th>
                <th scope="col">Ends at</th>
              </tr>
            </thead>
            <tbody>
              {sections.map((s, i) => {
                const actual = timer.perSection[s.id];
                const over = actual > s.targetSeconds;
                return (
                  <tr key={s.id} data-current={s.id === current.section || undefined}>
                    <th scope="row">
                      {s.title}
                      <span className={styles.who}>{s.who}</span>
                    </th>
                    <td>{formatClock(s.targetSeconds)}</td>
                    <td data-over={over || undefined}>
                      {formatClock(actual)}
                      {over && <span className={styles.overTag}> over</span>}
                    </td>
                    <td>{formatClock(sectionEnds[i]!)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <aside className={styles.side}>
          <section className={styles.clock} data-state={state} aria-labelledby="clock-title">
            <h2 id="clock-title" className={styles.kicker}>
              Time left
            </h2>
            <p className={styles.clockValue} role="timer" aria-live="off">
              {remaining <= 0 ? `+${formatClock(-remaining)}` : formatClock(remaining)}
            </p>
            <p className={styles.clockState}>{clockLabel[state]}</p>
            <div className={styles.clockButtons}>
              <button type="button" className={styles.button} onClick={() => setRunning(!running)}>
                {running ? (
                  <Pause size={20} aria-hidden="true" />
                ) : (
                  <Play size={20} aria-hidden="true" />
                )}
                {running ? 'Pause' : 'Start'}
              </button>
              <button type="button" className={styles.ghost} onClick={timer.reset}>
                <RotateCcw size={20} aria-hidden="true" /> Reset
              </button>
            </div>
          </section>

          <section className={styles.nextBox} aria-labelledby="next-title">
            <p className={styles.kicker} id="next-title">
              Next
            </p>
            {next ? (
              <>
                <p className={styles.nextTitle}>{next.title}</p>
                <p className={styles.nextSpeaker}>{next.speaker}</p>
              </>
            ) : (
              <p className={styles.nextTitle}>End of the talk</p>
            )}
          </section>

          <nav className={styles.navButtons} aria-label="Beats">
            <button
              type="button"
              className={styles.button}
              onClick={nav.prev}
              disabled={beat === 0}
            >
              <ChevronLeft size={22} aria-hidden="true" /> Back
            </button>
            <button
              type="button"
              className={styles.button}
              onClick={nav.next}
              disabled={beat === BEAT_COUNT - 1}
            >
              Next <ChevronRight size={22} aria-hidden="true" />
            </button>
          </nav>
        </aside>
      </main>

      <footer className={styles.help}>
        → / Space / Page Down: next · ← / Page Up: back · Home: title. In the talk window: P
        presenter, F full screen, B black screen.
      </footer>
    </div>
  );
}
