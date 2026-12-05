import { useId, useLayoutEffect, useRef, type CSSProperties, type RefObject } from 'react';
import { blindSpotLabels } from '../talk-content.ts';
import { BLIND_SPOT_CONTEXT, type NoteExcerpt } from '../talk-data.ts';
import { CONTEXT_CARD, CONTEXT_CARD_SMALL, CONTEXT_EM, CONTEXT_EM_SMALL } from './layout.ts';
import { useMotionMode } from './motion.ts';
import { Obj } from './Obj.tsx';
import styles from './scene.module.css';

/** `text` with `mark` highlighted (the mark must be in the text). */
export function Marked({
  text,
  mark,
  markRef,
}: {
  text: string;
  mark: string;
  markRef?: RefObject<HTMLElement>;
}) {
  const at = text.indexOf(mark);
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark ref={markRef} className={styles.marker}>
        {mark}
      </mark>
      {text.slice(at + mark.length)}
    </>
  );
}

function Excerpt({
  label,
  excerpt,
  markRef,
  lineRef,
}: {
  label: string;
  excerpt: NoteExcerpt;
  markRef: RefObject<HTMLElement>;
  lineRef?: RefObject<HTMLSpanElement>;
}) {
  return (
    <div className={styles.contextExcerpt}>
      <p className={styles.contextLabel}>{label}</p>
      <p className={styles.contextText}>
        {excerpt.lines.map((line, i) => (
          <span key={i} ref={i === 0 ? lineRef : undefined} className={styles.contextLine}>
            <Marked
              text={line}
              mark={excerpt.mark}
              markRef={line.includes(excerpt.mark) ? markRef : undefined}
            />
            {i < excerpt.lines.length - 1 ? ' ' : null}
          </span>
        ))}
      </p>
    </div>
  );
}

/**
 * Limitations, L1/L2 (revision 2, stage 3): the two lines of Mia's notes that clash, the
 * key phrases marked, a thin line from the doubt to the decision it questions. Everything
 * is sized in em, so the small card on L2 is the same card scaled down.
 */
export function ContextCard({ small = false }: { small?: boolean }) {
  const motion = useMotionMode();
  const arrow = useId().replace(/:/g, '');
  const body = useRef<HTMLDivElement>(null);
  const decision = useRef<HTMLElement>(null);
  const doubt = useRef<HTMLElement>(null);
  const doubtFirst = useRef<HTMLSpanElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);

  // The connector: from the right end of the doubt, out past the line above it, up into the
  // gap between the excerpts, to the bottom of the decision. Measured in layout pixels
  // (the stage's scale does not change offsets).
  useLayoutEffect(() => {
    const draw = () => {
      const box = body.current;
      const dec = decision.current;
      const dou = doubt.current;
      const line = doubtFirst.current;
      const s = svg.current;
      const p = path.current;
      if (!box || !dec || !dou || !line || !s || !p || !box.offsetWidth) return;
      const em = parseFloat(getComputedStyle(box).fontSize) || 1;
      s.setAttribute('viewBox', `0 0 ${box.offsetWidth} ${box.offsetHeight}`);
      const ax = dec.offsetLeft + dec.offsetWidth / 2;
      const ay = dec.offsetTop + dec.offsetHeight + 0.12 * em;
      const bx = dou.offsetLeft + dou.offsetWidth + 0.3 * em;
      const by = dou.offsetTop + dou.offsetHeight / 2;
      const gx = Math.max(line.offsetLeft + line.offsetWidth, bx, ax) + 0.9 * em;
      const gy = (ay + line.offsetTop) / 2 - 0.1 * em;
      const r = 0.35 * em;
      p.setAttribute(
        'd',
        [
          `M ${bx} ${by}`,
          `H ${gx - r}`,
          `Q ${gx} ${by} ${gx} ${by - r}`,
          `V ${gy + r}`,
          `Q ${gx} ${gy} ${gx - r} ${gy}`,
          `H ${ax + r}`,
          `Q ${ax} ${gy} ${ax} ${gy - r}`,
          `V ${ay}`,
        ].join(' '),
      );
    };
    draw();
    let alive = true;
    void document.fonts?.ready.then(() => alive && draw());
    return () => {
      alive = false;
    };
  }, [small]);

  const em = small ? CONTEXT_EM_SMALL : CONTEXT_EM;
  const named = motion === 'full' || motion === 'none';
  return (
    <Obj
      name="blind-context"
      rect={small ? CONTEXT_CARD_SMALL : CONTEXT_CARD}
      as="figure"
      className={styles.contextCard}
      style={{ fontSize: em } as CSSProperties}
      aria-label={blindSpotLabels.context}
    >
      <div ref={body} className={styles.contextBody}>
        <Excerpt
          label={blindSpotLabels.decision}
          excerpt={BLIND_SPOT_CONTEXT.decision}
          markRef={decision}
        />
        <Excerpt
          label={blindSpotLabels.doubt}
          excerpt={BLIND_SPOT_CONTEXT.doubt}
          markRef={doubt}
          lineRef={doubtFirst}
        />
        <svg
          ref={svg}
          className={styles.contextLink}
          style={named ? { viewTransitionName: 'blind-link' } : undefined}
          aria-hidden="true"
          data-morph="blind-link"
        >
          <defs>
            <marker
              id={arrow}
              viewBox="0 0 10 10"
              refX="5"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
            </marker>
          </defs>
          <path ref={path} fill="none" markerEnd={`url(#${arrow})`} />
        </svg>
      </div>
    </Obj>
  );
}
