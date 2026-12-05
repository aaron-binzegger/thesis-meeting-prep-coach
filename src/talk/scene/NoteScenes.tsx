import { QRCodeSVG } from 'qrcode.react';
import { getScenario } from '../../data/index.ts';
import { headingOf } from '../beats.ts';
import type { Rect } from '../stage.ts';
import { labels, links } from '../talk-content.ts';
import { THREAD_SCENARIO_ID } from '../talk-data.ts';
import {
  CLOSE_SHEET,
  CLOSING_TEXT,
  END_SHEET,
  NOTE_CENTER,
  NOTE_TITLE,
  QR_CODES,
  TITLE_TEXT,
} from './layout.ts';
import { useMotionMode } from './motion.ts';
import { Ghosts, Obj } from './Obj.tsx';
import { SheetHalves } from './sheets.tsx';
import type { SceneProps } from './types.ts';
import styles from './scene.module.css';

const notesText = () => getScenario(THREAD_SCENARIO_ID)?.notes ?? '';

/** The crumpled student note: the one object allowed to lie at an angle. */
function CrumpledNote({ rect }: { rect: Rect }) {
  return (
    <Obj name="note" rect={rect} className={styles.noteObj} aria-hidden="true">
      <div className={styles.note}>
        <p className={styles.handwriting}>{notesText()}</p>
        <span className={styles.creases} />
      </div>
    </Obj>
  );
}

/** Beat 1: the crumpled note, the title, our names. */
export function TitleScene() {
  return (
    <>
      <CrumpledNote rect={NOTE_TITLE} />
      <Obj name="title" rect={TITLE_TEXT}>
        <h1 className={styles.titleName}>{labels.projectName}</h1>
        <p className={styles.presenters}>{labels.presenters}</p>
      </Obj>
    </>
  );
}

/**
 * Demo beats: the live app itself is the persistent DemoLayer. Coming from the title, the
 * note lands flat on Luca's notes field, then fades and leaves the real field.
 */
export function DemoScene({ beat, from, noteField }: SceneProps) {
  const motion = useMotionMode();
  const landing = motion === 'full' && from?.id === 'title' && beat.ref === 'luca' && noteField;
  return landing ? (
    <Obj name="note" rect={noteField} className={styles.noteFlat} aria-hidden="true">
      <p className={styles.noteFlatText}>{notesText()}</p>
    </Obj>
  ) : null;
}

/** The three limitation cards collapse into the note. */
const collapsing = ['blind-gemini', 'lim-number', 'lim-scope'];

/** Ending: everything collapses into the note; the note unfolds into the prep sheet. */
export function EndingScene({ beat, index }: SceneProps) {
  if (beat.ref === 'note') {
    const c = NOTE_CENTER;
    return (
      <>
        <Ghosts
          names={collapsing}
          rect={{ x: c.x + c.w / 2 - 40, y: c.y + c.h / 2 - 40, w: 80, h: 80 }}
        />
        <CrumpledNote rect={NOTE_CENTER} />
      </>
    );
  }
  const closing = beat.ref === 'close';
  const sheet = closing ? CLOSE_SHEET : END_SHEET;
  return (
    <>
      <Obj name="note" rect={sheet} className={styles.endSheet}>
        <SheetHalves width={sheet.w} height={sheet.h} />
      </Obj>
      {closing ? (
        <>
          <Obj name="closing" rect={CLOSING_TEXT} as="p" className={styles.closing}>
            {headingOf(index)}
          </Obj>
          <Obj name="qr" rect={QR_CODES} className={styles.qrs}>
            <figure className={styles.qr}>
              <QRCodeSVG
                value={links.liveDemo}
                size={210}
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
                size={210}
                marginSize={2}
                fgColor="#1b2440"
                bgColor="#ffffff"
                title={labels.repo}
              />
              <figcaption>{labels.repo}</figcaption>
            </figure>
          </Obj>
        </>
      ) : (
        // The closing line and the QR codes grow out of the sheet.
        <Ghosts
          names={['closing', 'qr']}
          rect={{ x: sheet.x + sheet.w - 120, y: 400, w: 120, h: 120 }}
        />
      )}
    </>
  );
}
