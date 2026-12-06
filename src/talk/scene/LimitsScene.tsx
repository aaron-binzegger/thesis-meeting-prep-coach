import { BookMarked, Check, Users, X } from 'lucide-react';
import { captionOf, reachedAt } from '../beats.ts';
import { labels } from '../talk-content.ts';
import { BLIND_SPOT, peerTest } from '../talk-data.ts';
import { limitCard } from './layout.ts';
import { Ghosts, Obj } from './Obj.tsx';
import type { SceneProps } from './types.ts';
import styles from './scene.module.css';

/**
 * Limitations 2 and 3: the context and Haiku/Gemini cards fold into the first of three cards; the
 * second (who the peer test reached) and the third (scope) follow, the third out of the second.
 */
export function LimitsScene({ index }: SceneProps) {
  const scope = reachedAt(index, 'limitations', 'scope');
  return (
    <>
      <Obj name="blind-gemini" rect={limitCard(0)} as="article" className={styles.limitCard}>
        <h2 className={styles.limitTitle}>{captionOf('limitations', 'row')}</h2>
        <p className={styles.limitModels}>
          <span data-pass="false">
            <X size={34} strokeWidth={3} aria-hidden="true" />
            {BLIND_SPOT.haiku.model} {labels.missed}
          </span>
          <span data-pass="true">
            <Check size={34} strokeWidth={3} aria-hidden="true" />
            {BLIND_SPOT.gemini.model} {labels.caught}
          </span>
        </p>
      </Obj>
      <Ghosts names={['blind-haiku', 'blind-context', 'blind-link']} rect={limitCard(0)} />

      <Obj name="lim-number" rect={limitCard(1)} as="article" className={styles.limitCard}>
        <Users className={styles.limitIcon} size={84} strokeWidth={1.6} aria-hidden="true" />
        <h2 className={styles.limitTitle}>{captionOf('limitations', 'number')}</h2>
        <p className={styles.limitNumbers}>
          n = {peerTest.n} {labels.peerSampleUnit}
        </p>
      </Obj>

      {scope ? (
        <Obj name="lim-scope" rect={limitCard(2)} as="article" className={styles.limitCard}>
          <BookMarked className={styles.limitIcon} size={84} strokeWidth={1.6} aria-hidden="true" />
          <h2 className={styles.limitTitle}>{captionOf('limitations', 'scope')}</h2>
        </Obj>
      ) : (
        <Ghosts names={['lim-scope']} rect={limitCard(1)} />
      )}
    </>
  );
}
