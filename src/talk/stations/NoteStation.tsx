import { QRCodeSVG } from 'qrcode.react';
import { getScenario } from '../../data/index.ts';
import { captionOf, type StationView } from '../beats.ts';
import { labels, links } from '../talk-content.ts';
import { THREAD_SCENARIO_ID } from '../talk-data.ts';
import { Caption, Station, ThreadSheet } from './shared.tsx';
import styles from './NoteStation.module.css';

/**
 * Stations 0 and 7 share one spot on the desk: the crumpled note of the opening scene,
 * which unfolds into the finished prep sheet at the end of the talk.
 */
export function NoteStation({ title, ending }: { title: StationView; ending: StationView }) {
  const notes = getScenario(THREAD_SCENARIO_ID)?.notes ?? '';
  const unfolded = ending.reached('unfold');
  const closing = ending.reached('close');
  const view = ending.status === 'active' ? ending : title;

  return (
    <Station id="title" view={view} label={labels.projectName}>
      <div className={styles.noteWrap} data-unfolded={unfolded}>
        <div className={styles.breathe}>
          <div className={styles.note} aria-hidden="true">
            <p className={styles.handwriting}>{notes}</p>
            <span className={styles.creases} />
          </div>
        </div>
      </div>

      <div className={styles.sheet} data-shown={unfolded}>
        <div className={styles.sheetScale}>
          <ThreadSheet />
        </div>
      </div>

      <div className={styles.titleText} data-shown={!unfolded}>
        <h1 className={styles.name}>{labels.projectName}</h1>
        <p className={styles.presenters}>{labels.presenters}</p>
      </div>

      <Caption text={captionOf('ending', 'close')} shown={closing} className={styles.closing} />
      <div className={styles.qrs} data-shown={closing}>
        <figure className={styles.qr}>
          <QRCodeSVG
            value={links.liveDemo}
            size={230}
            marginSize={2}
            fgColor="#1b2440"
            bgColor="#ffffff"
            title={labels.liveDemo}
          />
          <figcaption>{labels.liveDemo}</figcaption>
        </figure>
        <figure className={styles.qr}>
          <QRCodeSVG
            value={links.repo}
            size={230}
            marginSize={2}
            fgColor="#1b2440"
            bgColor="#ffffff"
            title={labels.repo}
          />
          <figcaption>{labels.repo}</figcaption>
        </figure>
      </div>
    </Station>
  );
}
