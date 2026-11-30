import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { getScenario } from '../../data/index.ts';
import { captionOf, type StationView } from '../beats.ts';
import { labels } from '../talk-content.ts';
import { B_S2_INVENTED_TOPICS, THREAD_SCENARIO_ID } from '../talk-data.ts';
import { Caption, Inert, Station, ThreadSheet } from './shared.tsx';
import shared from './shared.module.css';
import styles from './CompareStation.module.css';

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
 * The plain-AI output (B-S2), verbatim, set lightly as on paper. The three topics it
 * invented for Luca are marked so they can light up.
 */
function BaselineText({ text, lit }: { text: string; lit: boolean }) {
  return (
    <div className={styles.baselineText} data-lit={lit}>
      {text.split('\n').map((raw, i) => {
        const line = raw.trimEnd();
        if (!line) return <div key={i} className={styles.gap} />;
        if (line.startsWith('# '))
          return (
            <p key={i} className={styles.h1}>
              {line.slice(2)}
            </p>
          );
        if (line.startsWith('- ')) {
          const invented = B_S2_INVENTED_TOPICS.includes(topicText(line));
          return (
            <p
              key={i}
              className={styles.bullet}
              data-invented={invented || undefined}
              data-lit={invented ? lit : undefined}
            >
              <span className={styles.mark}>{inline(line.slice(2))}</span>
            </p>
          );
        }
        return <p key={i}>{inline(line)}</p>;
      })}
    </div>
  );
}

/** Station 2: same notes, plain prompt (left) and the coach (right). */
export function CompareStation({ view }: { view: StationView }) {
  const baseline = getScenario(THREAD_SCENARIO_ID)?.baselineText ?? '';
  const lit = view.reached('topics');
  const contentRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  // Scroll the paper so the invented topics sit where the camera zooms in.
  useLayoutEffect(() => {
    const measure = () => {
      const first = contentRef.current?.querySelector<HTMLElement>('[data-invented]');
      if (first) setOffset(Math.max(0, first.offsetTop - 380));
    };
    measure();
    void document.fonts?.ready.then(measure);
  }, []);

  return (
    <Station id="compare" view={view} label="Plain prompt and coach, side by side">
      <Caption
        text={captionOf('compare', 'sheets')}
        shown={view.status !== 'before'}
        className={styles.caption}
      />

      <div className={styles.column} data-side="left" data-open={view.status !== 'before'}>
        <span className={`${shared.tag} ${styles.tag}`}>{labels.plainPrompt}</span>
        <div className={`${shared.paper} ${styles.paper}`}>
          <Inert>
            <div ref={contentRef} style={{ transform: `translateY(${-offset}px)` }}>
              <BaselineText text={baseline} lit={lit} />
            </div>
          </Inert>
        </div>
        <Caption
          text={captionOf('compare', 'topics')}
          shown={lit}
          className={styles.topicsCaption}
        />
      </div>

      <div className={styles.column} data-side="right" data-open={view.status !== 'before'}>
        <span className={`${shared.tag} ${styles.tag}`}>{labels.coach}</span>
        <div className={`${shared.paper} ${styles.paper}`}>
          <div className={styles.sheetScale}>
            <ThreadSheet />
          </div>
        </div>
      </div>
    </Station>
  );
}
