import { Check, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { captionOf, type StationView } from '../beats.ts';
import { versionOrderRefs, VERSION_STEP } from '../camera.ts';
import { labels } from '../talk-content.ts';
import {
  R2_TEST_NOTE,
  versionNames,
  versionSnippets,
  type PromiseChecks,
  type VersionSnippet,
} from '../talk-data.ts';
import { PROMISES } from './promiseIcons.ts';
import { Station, ThreadSheet } from './shared.tsx';
import shared from './shared.module.css';
import styles from './VersionsStation.module.css';

const promiseLabel: Record<keyof PromiseChecks, string> = {
  rules: labels.promiseRules,
  decisions: labels.promiseDecisions,
  notes: labels.promiseNotes,
};

/** Three promise icons with ✓ / ✗ and a text label (never colour alone). */
export function PromiseMarks({ checks }: { checks: PromiseChecks }) {
  return (
    <ul className={styles.marks}>
      {PROMISES.map(({ ref, Icon }) => {
        const kept = checks[ref];
        return (
          <li key={ref} className={styles.markItem} data-kept={kept}>
            <Icon size={40} strokeWidth={1.8} aria-hidden="true" />
            <span>{promiseLabel[ref]}</span>
            {kept ? (
              <Check className={styles.markIcon} size={40} strokeWidth={3} aria-hidden="true" />
            ) : (
              <X className={styles.markIcon} size={40} strokeWidth={3} aria-hidden="true" />
            )}
            <span className={styles.markText}>{kept ? labels.kept : labels.broken}</span>
          </li>
        );
      })}
    </ul>
  );
}

function Snippet({ snippet, throwing }: { snippet: VersionSnippet; throwing: boolean }) {
  if (snippet.version === 'R3.1') {
    return (
      <div className={styles.sheetWindow}>
        <div className={styles.sheetScale}>
          <ThreadSheet />
        </div>
      </div>
    );
  }
  return (
    <div className={styles.snippet} data-version={snippet.version}>
      {snippet.quoteHeading && <p className={styles.quoteHeading}>{snippet.quoteHeading}</p>}
      <ul className={styles.quotes}>
        {snippet.quotes.map((q) => (
          <li key={q}>
            <blockquote className={shared.quote}>“{q}”</blockquote>
          </li>
        ))}
      </ul>
      {snippet.version === 'R2' && (
        <>
          <p className={styles.testNote}>
            <span className={styles.testNoteLabel}>{labels.testNote}</span>“{R2_TEST_NOTE}”
          </p>
          {/* The key design decision: the fact sheet is crumpled and thrown away. */}
          <div className={styles.factSheet} data-thrown={throwing} aria-hidden="true">
            <span>{labels.factSheet}</span>
            <i />
            <i />
            <i />
            <i />
          </div>
        </>
      )}
    </div>
  );
}

/** Station 4: five cards along the depth axis, one beat per card. */
export function VersionsStation({ view }: { view: StationView }) {
  const current =
    view.status === 'before'
      ? -1
      : view.status === 'after'
        ? versionOrderRefs.length - 1
        : versionOrderRefs.indexOf(view.current ?? '');

  return (
    <Station id="versions" view={view} label="Five versions">
      {versionSnippets.map((snippet, i) => {
        const state = i === current ? 'current' : i < current ? 'past' : 'future';
        const style: CSSProperties = {
          transform: `translate3d(${i * VERSION_STEP.x}px, 0, ${i * VERSION_STEP.z}px)`,
        };
        return (
          <article
            key={snippet.version}
            className={styles.slot}
            style={style}
            data-visible={view.status === 'active'}
          >
            <div className={styles.card} data-state={state}>
              <header className={styles.head}>
                <h2 className={styles.name}>{versionNames[snippet.version]}</h2>
                <span className={shared.runId}>{snippet.runId}</span>
              </header>
              <Snippet snippet={snippet} throwing={i <= current && snippet.version === 'R2'} />
              <footer className={styles.foot}>
                <PromiseMarks checks={snippet.promises} />
                <p className={styles.verdict}>{captionOf('versions', snippet.version)}</p>
              </footer>
            </div>
          </article>
        );
      })}
    </Station>
  );
}
