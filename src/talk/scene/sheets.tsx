import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { PrepSheetView } from '../../components/PrepSheet/PrepSheetView.tsx';
import { getMeetingType, getScenario, getSheet } from '../../data/index.ts';
import { B_S2_INVENTED_TOPICS, THREAD_SCENARIO_ID } from '../talk-data.ts';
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

/**
 * The thread sheet at `scale`, cut after the last whole section that fits `height`, with
 * "…" below. Nothing is cut mid-sentence.
 */
export function SheetCrop({
  width,
  height,
  scale,
}: {
  width: number;
  height: number;
  scale: number;
}) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [cut, setCut] = useState<number | null>(null);
  const ELLIPSIS = 56;

  useLayoutEffect(() => {
    const measure = () => {
      const inner = innerRef.current;
      if (!inner) return;
      const total = inner.scrollHeight * scale;
      if (total === 0 || total <= height) {
        setCut(null);
        return;
      }
      const room = (height - ELLIPSIS) / scale;
      let best = 0;
      inner.querySelectorAll('section').forEach((section) => {
        const bottom = section.offsetTop + section.offsetHeight;
        if (bottom <= room) best = Math.max(best, bottom);
      });
      setCut(best > 0 ? best * scale : room * scale);
    };
    measure();
    let alive = true;
    void document.fonts?.ready.then(() => alive && measure());
    return () => {
      alive = false;
    };
  }, [height, scale]);

  return (
    <div className={styles.sheetCrop} style={{ width }}>
      <div className={styles.sheetWindow} style={{ height: cut ?? undefined }}>
        <div
          ref={innerRef}
          className={styles.sheetScale}
          style={{ width: width / scale, transform: `scale(${scale})` }}
        >
          <ThreadSheet />
        </div>
      </div>
      {cut !== null && (
        <p className={styles.sheetMore} aria-hidden="true">
          …
        </p>
      )}
    </div>
  );
}

/** **bold** and _italic_ inside one line of the verbatim baseline output. */
function inline(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.length > 2 && part.startsWith('_') && part.endsWith('_'))
      return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

const topicText = (line: string) => line.replace(/^- _/, '').replace(/_$/, '');

/**
 * Verbatim excerpt of the plain-prompt output (B-S2): the opening, then the topic part.
 * Cuts are marked with "…" and fall between whole blocks.
 */
function baselineExcerpt(): string[] {
  const lines = (getScenario(THREAD_SCENARIO_ID)?.baselineText ?? '')
    .split('\n')
    .map((l) => l.trimEnd());
  const at = (prefix: string) => lines.findIndex((l) => l.startsWith(prefix));
  const two = at('**2.');
  const four = at('**4.');
  const five = at('**5.');
  if (two < 0 || four < 0 || five < 0) return lines;
  const trim = (part: string[]) => part.filter((l, i, a) => l || (i > 0 && i < a.length - 1));
  return [...trim(lines.slice(0, two)), '…', ...trim(lines.slice(four, five)), '…'];
}

/** Index (0–2) of the invented topic on this line, or -1. */
function topicIndex(line: string): number {
  if (!line.startsWith('- ')) return -1;
  return B_S2_INVENTED_TOPICS.indexOf(topicText(line));
}

/**
 * The plain-AI output, set lightly as on paper. `renderTopic` decides how each of the
 * three invented topic lines is drawn (they become the promise cards).
 */
export function BaselineText({
  renderTopic,
}: {
  renderTopic: (i: number, text: ReactNode) => ReactNode;
}) {
  return (
    <div className={styles.baselineText}>
      {baselineExcerpt().map((line, i) => {
        if (!line) return <div key={i} className={styles.gap} />;
        if (line === '…')
          return (
            <p key={i} className={styles.cut}>
              …
            </p>
          );
        if (line.startsWith('# '))
          return (
            <p key={i} className={styles.h1}>
              {line.slice(2)}
            </p>
          );
        const topic = topicIndex(line);
        if (topic >= 0)
          return <Fragment key={i}>{renderTopic(topic, inline(line.slice(2)))}</Fragment>;
        if (line.startsWith('- '))
          return (
            <p key={i} className={styles.bullet}>
              {inline(line.slice(2))}
            </p>
          );
        return <p key={i}>{inline(line)}</p>;
      })}
    </div>
  );
}
