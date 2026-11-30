import { captionOf, type StationView } from '../beats.ts';
import { Station } from './shared.tsx';
import { PROMISES } from './promiseIcons.ts';
import styles from './PromisesStation.module.css';

/** Station 3: three cards lift out of the desk, one per beat ("One… Two… Three…"). */
export function PromisesStation({ view }: { view: StationView }) {
  return (
    <Station id="promises" view={view} label="Three promises">
      <ol className={styles.cards}>
        {PROMISES.map(({ ref, Icon }, i) => (
          <li key={ref} className={styles.card} data-up={view.reached(ref)}>
            <span className={styles.number} aria-hidden="true">
              {i + 1}
            </span>
            <Icon className={styles.icon} size={112} strokeWidth={1.6} aria-hidden="true" />
            <p className={styles.text}>{captionOf('promises', ref)}</p>
          </li>
        ))}
      </ol>
    </Station>
  );
}
