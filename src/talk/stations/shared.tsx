import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { PrepSheetView } from '../../components/PrepSheet/PrepSheetView.tsx';
import { getMeetingType, getScenario, getSheet } from '../../data/index.ts';
import type { StationView } from '../beats.ts';
import { STAGE_H, STAGE_W, stationCenter } from '../camera.ts';
import type { StationId } from '../talk-content.ts';
import { THREAD_SCENARIO_ID } from '../talk-data.ts';
import styles from './shared.module.css';

export interface StationProps {
  view: StationView;
}

/** A 1920 × 1080 box on the desk, centred on the station's spot. */
export function Station({
  id,
  view,
  label,
  className,
  children,
}: {
  id: StationId;
  view: StationView;
  /** Accessible name of the station. */
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const c = stationCenter[id];
  const style: CSSProperties = {
    left: c.x - STAGE_W / 2,
    top: c.y - STAGE_H / 2,
    width: STAGE_W,
    height: STAGE_H,
  };
  return (
    <section
      className={[styles.station, className].filter(Boolean).join(' ')}
      style={style}
      data-station={id}
      data-status={view.status}
      aria-label={label}
      aria-hidden={view.status !== 'active'}
    >
      {children}
    </section>
  );
}

/** Big on-screen text of a beat. Fades in once its beat is reached. */
export function Caption({
  text,
  shown,
  className,
  style,
}: {
  text: string | undefined;
  shown: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  if (!text) return null;
  return (
    <p
      className={[styles.caption, className].filter(Boolean).join(' ')}
      data-shown={shown}
      style={style}
    >
      {text}
    </p>
  );
}

/**
 * Makes its content inert: not focusable, not clickable, hidden from assistive tech.
 * Used for decorative copies of real components on the canvas. React 18 does not know
 * the `inert` attribute yet, so it is set on the DOM node.
 */
export function Inert({
  active = true,
  className,
  style,
  children,
}: {
  active?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (active) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  }, [active]);
  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}

/** The real prep sheet of the talk's thread (Luca, R3.1-S2), rendered by the app's component. */
export function ThreadSheet() {
  const scenario = getScenario(THREAD_SCENARIO_ID);
  const sheet = getSheet(scenario?.sheetId);
  if (!scenario || !sheet) return null;
  const meetingTitle = getMeetingType(scenario.meeting)?.title ?? 'Meeting 1';
  return (
    <Inert>
      <div aria-hidden="true">
        <PrepSheetView sheet={sheet} scenario={scenario} meetingTitle={meetingTitle} />
      </div>
    </Inert>
  );
}
