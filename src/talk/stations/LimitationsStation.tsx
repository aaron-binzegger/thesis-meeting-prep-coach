import { BookMarked, Layers } from 'lucide-react';
import { captionOf, type StationView } from '../beats.ts';
import { labels } from '../talk-content.ts';
import { BLIND_SPOT, versionNames, versionTotal } from '../talk-data.ts';
import { Station } from './shared.tsx';
import styles from './LimitationsStation.module.css';

/** Station 6: three small cards. The first is the decision blind spot. */
export function LimitationsStation({ view }: { view: StationView }) {
  const blind = view.reached('blind-spot');
  return (
    <Station id="limitations" view={view} label="Limitations">
      <article className={`${styles.card} ${styles.wide}`} data-shown={blind}>
        <h2 className={styles.title}>{captionOf('limitations', 'blind-spot')}</h2>
        <div className={styles.blind}>
          <div className={styles.crackedTile} data-cracked={blind} aria-hidden="true">
            <span>{BLIND_SPOT.haiku.runId}</span>
            <svg viewBox="0 0 200 150" className={styles.crack} preserveAspectRatio="none">
              <path d="M96 0 L104 28 L88 52 L110 78 L94 104 L116 128 L104 150" pathLength={1} />
              <path d="M88 52 L60 64 L46 88" pathLength={1} />
              <path d="M110 78 L140 86 L156 110" pathLength={1} />
            </svg>
          </div>
          <div className={styles.models}>
            <figure
              className={styles.model}
              data-shown={blind}
              style={{ transitionDelay: '700ms' }}
            >
              <figcaption className={styles.modelHead}>
                <span>{BLIND_SPOT.haiku.model}</span>
                <span className={styles.missed}>{labels.missed}</span>
              </figcaption>
              <blockquote className={styles.mini}>“{BLIND_SPOT.haiku.text}”</blockquote>
            </figure>
            <figure
              className={styles.model}
              data-shown={blind}
              style={{ transitionDelay: '1100ms' }}
            >
              <figcaption className={styles.modelHead}>
                <span>{BLIND_SPOT.gemini.model}</span>
              </figcaption>
              <blockquote className={styles.mini}>“{BLIND_SPOT.gemini.text}”</blockquote>
            </figure>
          </div>
        </div>
      </article>

      <article className={`${styles.card} ${styles.second}`} data-shown={view.reached('number')}>
        <Layers className={styles.icon} size={84} strokeWidth={1.6} aria-hidden="true" />
        <h2 className={styles.title}>{captionOf('limitations', 'number')}</h2>
        <p className={styles.numbers}>
          <span>
            {versionNames.R1} {versionTotal('R1')}
          </span>
          <span>
            {versionNames['R3.1']} {versionTotal('R3.1')}
          </span>
        </p>
      </article>

      <article className={`${styles.card} ${styles.third}`} data-shown={view.reached('scope')}>
        <BookMarked className={styles.icon} size={84} strokeWidth={1.6} aria-hidden="true" />
        <h2 className={styles.title}>{captionOf('limitations', 'scope')}</h2>
      </article>
    </Station>
  );
}
