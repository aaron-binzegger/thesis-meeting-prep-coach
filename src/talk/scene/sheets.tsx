import { useLayoutEffect, useRef, useState } from 'react';
import { PrepSheetView } from '../../components/PrepSheet/PrepSheetView.tsx';
import { getMeetingType, getScenario, getSheet } from '../../data/index.ts';
import { THREAD_SCENARIO_ID } from '../talk-data.ts';
import { Inert } from './Obj.tsx';
import styles from './scene.module.css';

/** The real prep sheet of the talk's thread (Luca, R3.1-S2), rendered by the app's component. */
function ThreadSheet() {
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

/** Natural width of the sheet (the app's --sheet-max, 56rem). */
const SHEET_NATURAL_W = 896;

/** Space between the two halves of the sheet (stage pixels). */
const HALVES_GAP = 40;

/**
 * The whole thread sheet, split at the section boundary closest to its middle, the two
 * halves side by side and scaled to fit `width` × `height`. Every section is there and
 * nothing is cut mid-section; split in two, the sheet is about twice as large as one
 * long page.
 */
export function SheetHalves({ width, height }: { width: number; height: number }) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [split, setSplit] = useState<{ total: number; cut: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const inner = innerRef.current;
      const total = inner?.scrollHeight ?? 0;
      if (!inner || total === 0) return;
      let cut = total / 2;
      let best = Infinity;
      inner.querySelectorAll('section').forEach((section) => {
        const top = section.offsetTop;
        if (top > 0 && Math.abs(top - total / 2) < best) {
          best = Math.abs(top - total / 2);
          cut = top;
        }
      });
      setSplit({ total, cut });
    };
    measure();
    let alive = true;
    void document.fonts?.ready.then(() => alive && measure());
    return () => {
      alive = false;
    };
  }, []);

  const tallest = split ? Math.max(split.cut, split.total - split.cut) : 0;
  const scale = tallest
    ? Math.min(height / tallest, (width - HALVES_GAP) / (2 * SHEET_NATURAL_W))
    : 0.4;
  const half = (part: 'top' | 'bottom') => {
    const top = part === 'bottom' && split ? split.cut : 0;
    const h = split ? (part === 'top' ? split.cut : split.total - split.cut) : undefined;
    return (
      <div
        className={styles.sheetWindow}
        style={{ width: SHEET_NATURAL_W * scale, height: h === undefined ? undefined : h * scale }}
      >
        <div
          ref={part === 'top' ? innerRef : undefined}
          className={styles.sheetScale}
          style={{ width: SHEET_NATURAL_W, transform: `scale(${scale}) translateY(${-top}px)` }}
        >
          <ThreadSheet />
        </div>
      </div>
    );
  };

  return (
    <div className={styles.sheetHalves} style={{ gap: HALVES_GAP }}>
      {half('top')}
      {split && half('bottom')}
    </div>
  );
}
