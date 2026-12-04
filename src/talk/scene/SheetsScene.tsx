import type { ReactNode } from 'react';
import { reachedAt } from '../beats.ts';
import { captionOf } from '../beats.ts';
import { labels } from '../talk-content.ts';
import { LEFT_SHEET, promiseCard, RIGHT_SHEET } from './layout.ts';
import { AutoFit, Ghosts, Inert, Obj } from './Obj.tsx';
import { PROMISES } from './promises.ts';
import { BaselineText, SheetCrop } from './sheets.tsx';
import type { SceneProps } from './types.ts';
import styles from './scene.module.css';

const promiseName = (i: number) => `promise-${i + 1}`;

/** Demo → compare: the plain-prompt sheet grows out of the app sheet (ghost in the demo). */
export function BaselineOrigin() {
  return <Ghosts names={['baseline']} rect={RIGHT_SHEET} />;
}

/** One promise card, numbered, with its icon (one per beat: "One… Two… Three…"). */
export function PromiseCard({ i, rect }: { i: number; rect: typeof RIGHT_SHEET }) {
  const { Icon, ref } = PROMISES[i]!;
  return (
    <Obj name={promiseName(i)} rect={rect} as="li" className={styles.promiseCard}>
      <span className={styles.promiseNumber} aria-hidden="true">
        {i + 1}
      </span>
      <Icon className={styles.promiseIcon} size={96} strokeWidth={1.6} aria-hidden="true" />
      <p className={styles.promiseText}>{captionOf('promises', ref)}</p>
    </Obj>
  );
}

/**
 * Compare (2 beats) and promises (3 beats): the plain prompt next to the coach. The three
 * topics it invented get a red marker, then lift out one by one and become the promises.
 */
export function SheetsScene({ beat, index }: SceneProps) {
  const promises = beat.station === 'promises';
  const marked = promises || beat.ref === 'topics';
  const lifted = PROMISES.map(({ ref }) => promises && reachedAt(index, 'promises', ref));

  const renderTopic = (i: number, text: ReactNode) =>
    lifted[i] ? (
      // Keeps the line's place in the sheet; the line itself is now a card.
      <p key={i} className={`${styles.bullet} ${styles.topic}`} style={{ visibility: 'hidden' }}>
        {text}
      </p>
    ) : (
      <Obj
        key={i}
        name={promiseName(i)}
        as="p"
        className={`${styles.bullet} ${styles.topic}`}
        data-marked={marked}
      >
        {text}
      </Obj>
    );

  return (
    <>
      <Obj
        name="baseline"
        rect={LEFT_SHEET}
        className={styles.paperSheet}
        data-faded={promises}
        aria-label={labels.plainPrompt}
      >
        <span className={styles.tag}>{labels.plainPrompt}</span>
        <Inert>
          <AutoFit height={LEFT_SHEET.h - 96} min={0.7}>
            <BaselineText renderTopic={renderTopic} />
          </AutoFit>
        </Inert>
      </Obj>

      <Obj
        name="app"
        rect={RIGHT_SHEET}
        className={styles.paperSheet}
        data-faded={promises}
        aria-label={labels.coach}
      >
        <span className={styles.tag}>{labels.coach}</span>
        <div className={styles.coachWindow}>
          <SheetCrop width={RIGHT_SHEET.w - 96} height={RIGHT_SHEET.h - 80} scale={0.6} />
        </div>
      </Obj>

      {promises && (
        <ol className={styles.promiseList} aria-label="Three promises">
          {PROMISES.map((_, i) =>
            lifted[i] ? <PromiseCard key={i} i={i} rect={promiseCard(i)} /> : null,
          )}
        </ol>
      )}
    </>
  );
}
