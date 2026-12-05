import { Check, X } from 'lucide-react';
import { useLayoutEffect, useState, type CSSProperties, type TransitionEvent } from 'react';
import { promptVersionOf } from '../beats.ts';
import { MORPH_MS } from '../morph.ts';
import { linesBox, lineTop, type Box } from '../prompt.ts';
import { labels, promptDesign, type Beat } from '../talk-content.ts';
import {
  BASELINE_QUOTES,
  R2_TEST_NOTE,
  runs,
  versionNames,
  versionOrder,
  versionSnippets,
  wallColumns,
  type PromiseChecks,
} from '../talk-data.ts';
import {
  columnName,
  FACT_SHEET,
  PROMPT_CLIP,
  PROMPT_VIEW,
  promiseMark,
  TEST_NOTE,
  tileRect,
  TIMELINE_LINE,
  timelineDot,
  timelineLabel,
  wallColumnName,
} from './layout.ts';
import { useMotionMode } from './motion.ts';
import { Ghosts, Obj } from './Obj.tsx';
import { PROMISES } from './promises.ts';
import {
  cameraTransform,
  clipOn,
  fullCamera,
  measureCharEm,
  MONO_FONT,
  outside,
  sheetOf,
  zoomBlocks,
  zoomCamera,
} from './promptSheet.ts';
import type { SceneProps } from './types.ts';
import styles from './scene.module.css';

/** Three promise marks with ✓ / ✗ and a text label (never colour alone). */
function PromiseMarks({ checks }: { checks: PromiseChecks }) {
  return (
    <ul className={styles.marks}>
      {PROMISES.map(({ ref, Icon, label }, i) => {
        const kept = checks[ref];
        return (
          <Obj
            key={ref}
            name={`promise-${i + 1}`}
            rect={promiseMark(i)}
            as="li"
            className={styles.mark}
            data-kept={kept}
          >
            <Icon size={40} strokeWidth={1.8} aria-hidden="true" />
            <span>{label}</span>
            {kept ? (
              <Check className={styles.markIcon} size={40} strokeWidth={3} aria-hidden="true" />
            ) : (
              <X className={styles.markIcon} size={40} strokeWidth={3} aria-hidden="true" />
            )}
            <span className={styles.srOnly}>{kept ? labels.kept : labels.broken}</span>
          </Obj>
        );
      })}
    </ul>
  );
}

/** Per beat: is the camera on its zoom target yet? (Merged beats hold the full view first.) */
function useZoomed(beat: Beat, autoZoom: boolean): boolean {
  const [zoomedBeat, setZoomedBeat] = useState<string | null>(null);
  const [lastBeat, setLastBeat] = useState(beat.id);
  if (lastBeat !== beat.id) {
    setLastBeat(beat.id);
    setZoomedBeat(null);
  }
  useLayoutEffect(() => {
    if (!autoZoom || zoomedBeat === beat.id) return;
    const t = window.setTimeout(() => setZoomedBeat(beat.id), MORPH_MS + promptDesign.holdMs);
    return () => window.clearTimeout(t);
  }, [autoZoom, beat.id, zoomedBeat]);
  if (!beat.zoom) return false;
  return !autoZoom || zoomedBeat === beat.id;
}

/**
 * Prompt design (talk spec revision 2, stage 1): the real prompt of each version on one
 * sheet. The sheet stays in place; between versions its text morphs (it grows), within a
 * version the camera zooms onto the passage being talked about and back out. New lines
 * compared with the previous version carry a marker. Timeline on top, promise marks below.
 */
export function VersionsScene({ beat, from }: SceneProps) {
  const motion = useMotionMode();
  const [charEm] = useState(measureCharEm);
  const version = promptVersionOf(beat);
  const i = versionOrder.indexOf(version);
  const checks = versionSnippets[i]!.promises;
  const last = i === versionOrder.length - 1;
  const { lines, size } = sheetOf(version, charEm);

  const fromVersion = from?.station === 'versions' ? promptVersionOf(from) : undefined;
  const sameVersion = fromVersion === version;
  // Coming from another version onto a zoom beat (merged beats, or stepping back): show the
  // full prompt first, then zoom in by itself.
  const autoZoom = Boolean(beat.zoom) && from !== undefined && !sameVersion && motion !== 'none';
  const zoomed = useZoomed(beat, autoZoom);

  const blocks: [number, number][] = beat.zoom ? zoomBlocks(lines, beat.zoom) : [];
  const camera = zoomed ? zoomCamera(lines, blocks, charEm) : fullCamera(version, size, charEm);
  // The live sheet animates the camera only within a version; between versions the morph
  // (View Transition) moves it, and nothing may transition underneath.
  const moving = motion === 'full' && (sameVersion || (autoZoom && zoomed));

  // Once a zoom has settled, the sheet clips itself to the camera window, so the next
  // morph shrinks only the visible passage back into the full sheet.
  const cameraKey = zoomed ? (beat.zoom ?? '') : 'full';
  const [settled, setSettled] = useState<string | null>(null);
  const [settledBeat, setSettledBeat] = useState(beat.id);
  if (settledBeat !== beat.id) {
    setSettledBeat(beat.id);
    setSettled(null);
  }
  const clipped = zoomed && (!moving || settled === cameraKey);

  const factSheet = version === 'R2' && (beat.ref === 'R2' || beat.ref === 'R2-drop');
  const dropping = beat.ref === 'R2-drop';

  const sheetStyle: CSSProperties = {
    width: size.w,
    height: size.h,
    transform: cameraTransform(camera),
    ['--talk-mono' as string]: MONO_FONT,
    ...(clipped ? { clipPath: clipOn(camera, size) } : {}),
  };

  return (
    <>
      <Obj rect={TIMELINE_LINE} className={styles.timelineLine} aria-hidden="true" />
      <ol className={styles.timeline} aria-label="Versions">
        {versionOrder.map((v, k) => (
          <Obj
            key={v}
            name={columnName(v)}
            rect={timelineLabel(k)}
            as="li"
            className={styles.timelineLabel}
            data-active={k === i}
            aria-current={k === i ? 'step' : undefined}
          >
            {versionNames[v]}
          </Obj>
        ))}
      </ol>
      <Obj name="tl-dot" rect={timelineDot(i)} className={styles.timelineDot} aria-hidden="true" />

      <Obj rect={PROMPT_CLIP} className={styles.promptClip}>
        <Obj
          // Zoomed, the sheet has its own name: leaving it for another version, only the
          // visible passage shrinks back (morphs.ts) while the new sheet fades in sharp.
          name={zoomed ? 'card-zoom' : 'card'}
          className={styles.promptSheet}
          style={sheetStyle}
          data-move={moving}
          data-zoomed={zoomed}
          data-version={version}
          role="figure"
          aria-label={`${labels.promptOf} ${versionNames[version]}`}
          onTransitionEnd={(e: TransitionEvent) => {
            if (e.target === e.currentTarget && e.propertyName === 'transform')
              setSettled(cameraKey);
          }}
        >
          <div className={styles.promptText}>
            {lines.map((line, k) => (
              <div key={k} className={styles.promptLine} data-new={line.isNew || undefined}>
                {line.isNew && lines[k - 1]?.source !== line.source && (
                  <span className={styles.srOnly}>{labels.newLine} </span>
                )}
                <span>{line.text || ' '}</span>
              </div>
            ))}
          </div>
          {outside(lines.length, blocks).map(([a, b]) => (
            <div
              key={`veil-${a}`}
              className={styles.promptVeil}
              data-on={zoomed}
              style={{
                top: a === 0 ? 0 : lineTop(a),
                height:
                  (b === lines.length - 1 ? size.h : lineTop(b + 1)) - (a === 0 ? 0 : lineTop(a)),
              }}
              aria-hidden="true"
            />
          ))}
          {blocks.map(([a, b]) => {
            // Inset by a few pixels so the frames of two adjacent blocks never overlap.
            const box: Box = linesBox(lines, a, b, charEm, 16);
            box.y += 14;
            box.h -= 28;
            return (
              <div
                key={`frame-${a}`}
                className={styles.promptFrame}
                data-on={zoomed}
                style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
                aria-hidden="true"
              />
            );
          })}
        </Obj>
      </Obj>

      {version === 'baseline' && <BaselineQuotes top={camera.y + size.h * camera.scale + 56} />}

      {factSheet && (motion === 'full' || !dropping) && (
        <Obj
          name="factsheet"
          rect={FACT_SHEET}
          className={styles.factSheet}
          data-drop={dropping}
          aria-hidden="true"
        >
          <span>{labels.factSheet}</span>
          <i />
          <i />
          <i />
          <i />
          <i />
        </Obj>
      )}

      {beat.ref === 'R2-note' && (
        <Obj rect={TEST_NOTE} className={styles.testNote} data-enter={motion === 'full'}>
          <span className={styles.testNoteLabel}>{labels.testNote}</span>“{R2_TEST_NOTE}”
        </Obj>
      )}

      <PromiseMarks checks={checks} />

      {last && (
        // The sheet becomes one tile; the tile multiplies into the wall.
        <>
          <Ghosts
            names={wallColumns.map((c) => wallColumnName(c.id))}
            group="wcol"
            rect={tileRect(runs.find((r) => r.id === versionSnippets[i]!.runId)!)}
          />
          <Ghosts names={[columnName('ChatGPT'), columnName('Gemini')]} rect={timelineLabel(4)} />
        </>
      )}
    </>
  );
}

/** Baseline: the two output quotes (B-S3) below the readable prompt. */
function BaselineQuotes({ top }: { top: number }) {
  const runId = versionSnippets[0]!.runId;
  return (
    <Obj
      rect={{ x: PROMPT_VIEW.x, y: top, w: PROMPT_VIEW.w }}
      className={styles.baselineQuotes}
      aria-label={`${labels.output} ${runId}`}
    >
      <span className={styles.runId}>{runId}</span>
      <ul className={styles.quotes}>
        {BASELINE_QUOTES.map((q) => (
          <li key={q}>
            <blockquote className={styles.quote}>“{q}”</blockquote>
          </li>
        ))}
      </ul>
    </Obj>
  );
}
