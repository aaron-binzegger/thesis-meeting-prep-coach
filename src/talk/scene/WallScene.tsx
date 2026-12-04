import { Check, X } from 'lucide-react';
import { PeerCard, PeerDetail } from './PeerTest.tsx';
import type { Rect } from '../stage.ts';
import { blindSpotLabels, labels, wallRowLabels } from '../talk-content.ts';
import {
  BLIND_SPOT,
  BLIND_SPOT_ROW,
  columnTotal,
  runs,
  wallCell,
  wallColumns,
  wallRows,
  X2_RUN_ID,
  X2_SNIPPET,
  type Run,
} from '../talk-data.ts';
import {
  cellRect,
  columnHeader,
  columnName,
  columnTotal as totalRect,
  emptyCells,
  GEMINI_CARD,
  HAIKU_CARD,
  PEER_DETAIL,
  ROW_SEPARATOR,
  rowLabel,
  S4_BAND,
  tileRect,
  totalName,
  TOTALS_LABEL,
  wallColumnBox,
  wallColumnName,
  X2_CARD,
} from './layout.ts';
import { ContextCard, Marked } from './BlindContext.tsx';
import { Ghosts, Obj } from './Obj.tsx';
import type { SceneProps } from './types.ts';
import styles from './scene.module.css';

const runById = (id: string) => runs.find((r) => r.id === id)!;

/** `r` relative to the top-left corner of `box`. */
const within = (r: Rect, box: Rect): Rect => ({ ...r, x: r.x - box.x, y: r.y - box.y });

function Tile({ run, flipped, dim, box }: { run: Run; flipped: boolean; dim: boolean; box: Rect }) {
  const result = run.pass ? labels.pass : labels.fail;
  return (
    <Obj
      rect={within(tileRect(run), box)}
      className={styles.tile}
      data-tile={run.id}
      data-flipped={flipped}
      data-pass={flipped ? run.pass : undefined}
      data-dim={dim}
      role="img"
      aria-label={
        flipped
          ? `${run.id}: ${result}${run.reason ? `, ${run.reason}` : ''}${run.tool ? ` (${run.tool})` : ''}`
          : run.id
      }
    >
      {flipped && (
        <span className={styles.tileResult}>
          {run.pass ? (
            <Check size={26} strokeWidth={3} aria-hidden="true" />
          ) : (
            <X size={26} strokeWidth={3} aria-hidden="true" />
          )}
          {result}
        </span>
      )}
      <span className={styles.tileId}>{run.id}</span>
    </Obj>
  );
}

function BlindCard({ which }: { which: 'haiku' | 'gemini' }) {
  const spot = BLIND_SPOT[which];
  const caught = which === 'gemini';
  return (
    <Obj
      name={`blind-${which}`}
      rect={caught ? GEMINI_CARD : HAIKU_CARD}
      as="figure"
      className={styles.blindCard}
      data-pass={caught}
    >
      <figcaption className={styles.blindHead}>
        <span className={styles.blindModel}>{spot.model}</span>
        <span className={styles.runId}>{spot.runId}</span>
        <span className={styles.blindVerdict}>
          {caught ? (
            <Check size={34} strokeWidth={3} aria-hidden="true" />
          ) : (
            <X size={34} strokeWidth={3} aria-hidden="true" />
          )}
          {caught ? labels.caught : labels.missed}
        </span>
      </figcaption>
      <blockquote className={styles.quote}>
        {caught ? (
          <>
            “<Marked text={spot.text} mark={BLIND_SPOT.mark} />”
          </>
        ) : (
          <>
            “{spot.text} {/* Where Gemini's marker is: an empty, dashed slot of the same size. */}
            <span className={styles.markerSlot}>
              <span aria-hidden="true">{BLIND_SPOT.mark}</span>
              <span className={styles.srOnly}>({blindSpotLabels.noMark})</span>
            </span>
            ”
          </>
        )}
      </blockquote>
    </Obj>
  );
}

/**
 * The wall (4 beats) and the first two limitation beats: the 39 runs as a flat
 * scenario × version matrix. Tiles flip column by column; the X2 tile grows into its
 * snippet; then the S4 row lights up and two of its runs grow into the Haiku/Gemini cards.
 */
export function WallScene({ beat }: SceneProps) {
  const ref = beat.station === 'wall' ? beat.ref : `limit-${beat.ref}`;
  const flipped = ref !== 'turn';
  const x2 = ref === 'x2';
  const peer = ref === 'peer' || ref === 'peer-detail';
  const blind = ref === 'limit-row' || ref === 'limit-context' || ref === 'limit-blind-spot';
  const context = ref === 'limit-context';
  const cards = ref === 'limit-blind-spot';
  // From the context beat on, the S4 row dims too: only the cards are in front.
  const deep = context || cards;
  const dimRun = (run: Run) =>
    (x2 && run.id !== X2_RUN_ID) ||
    peer ||
    (blind && (deep || wallCell(run).row !== BLIND_SPOT_ROW));
  const dimAll = x2 || peer || blind;

  return (
    <>
      {blind && (
        <Obj rect={S4_BAND} className={styles.s4band} data-deep={deep} aria-hidden="true" />
      )}

      {wallColumns.map((c) => (
        <Obj
          key={c.id}
          name={columnName(c.id)}
          rect={columnHeader(c.id)}
          className={styles.colHeader}
          data-dim={dimAll}
        >
          <span>{c.name}</span>
          {c.sub && <span className={styles.colSub}>{c.sub}</span>}
        </Obj>
      ))}

      {wallRows.map((row) => {
        const text = wallRowLabels.find((r) => r.id === row)?.text ?? '';
        return (
          <Obj
            key={row}
            rect={rowLabel(row)}
            className={styles.rowLabel}
            data-dim={dimAll && !(blind && !deep && row === BLIND_SPOT_ROW)}
            data-lit={blind && !deep && row === BLIND_SPOT_ROW}
          >
            <strong>{row}</strong>
            <span>{text}</span>
          </Obj>
        );
      })}
      <Obj rect={ROW_SEPARATOR} className={styles.rowSeparator} aria-hidden="true" />

      {/* One box per column: the unit that grows out of the card and flips. */}
      {wallColumns.map((c) => {
        const box = wallColumnBox(c.id);
        return (
          <Obj
            key={c.id}
            name={wallColumnName(c.id)}
            group="wcol"
            rect={box}
            className={styles.wallColumn}
            data-column={c.id}
          >
            {emptyCells
              .filter((e) => e.column === c.id)
              .map(({ column, row }) => (
                <Obj
                  key={row}
                  rect={within(cellRect(column, row), box)}
                  className={styles.emptyCell}
                  data-dim={dimAll}
                  aria-label={labels.notTested}
                  role="img"
                />
              ))}
            {runs
              .filter((run) => wallCell(run).column === c.id)
              .map((run) => (
                <Tile key={run.id} run={run} flipped={flipped} dim={dimRun(run)} box={box} />
              ))}
          </Obj>
        );
      })}

      {flipped && (
        <>
          <Obj
            rect={TOTALS_LABEL}
            className={styles.totalsLabel}
            data-dim={dimAll}
            aria-hidden="true"
          >
            Σ
          </Obj>
          {wallColumns.map((c) => (
            <Obj
              key={c.id}
              name={totalName(c.id)}
              rect={totalRect(c.id)}
              className={styles.total}
              data-dim={dimAll}
            >
              {columnTotal(c.id)}
            </Obj>
          ))}
        </>
      )}

      {/* The version card shrank into this tile (forward), or grows out of it (back). */}
      {ref === 'turn' && (
        <Ghosts names={['card', 'card-zoom']} rect={tileRect(runById('R3.1-S2'))} />
      )}

      {x2 ? (
        <Obj name="x2card" rect={X2_CARD} as="figure" className={styles.x2Card}>
          <figcaption className={styles.x2Head}>
            <Check size={40} strokeWidth={3} aria-hidden="true" />
            <span>{labels.pass}</span>
            <span className={styles.runId}>{X2_RUN_ID}</span>
          </figcaption>
          <blockquote className={styles.quote}>“{X2_SNIPPET}”</blockquote>
        </Obj>
      ) : peer ? (
        // P1: the X2 card shrinks into the peer test card (same object, new content).
        <PeerCard />
      ) : (
        ref === 'flip' && <Ghosts names={['x2card']} rect={tileRect(runById(X2_RUN_ID))} />
      )}

      {/* P2: one line grows out of the bottom of the card (only with the detail switch on). */}
      {ref === 'peer-detail' && <PeerDetail />}
      {ref === 'peer' && <Ghosts names={['peer-detail']} rect={{ ...PEER_DETAIL, h: 8 }} />}

      {/* The row label "S4" grows into the context card. */}
      {ref === 'limit-row' && <Ghosts names={['blind-context']} rect={rowLabel(BLIND_SPOT_ROW)} />}
      {context && (
        <>
          <ContextCard />
          <Ghosts names={['blind-haiku']} rect={tileRect(runById(BLIND_SPOT.haiku.runId))} />
          <Ghosts names={['blind-gemini']} rect={tileRect(runById(BLIND_SPOT.gemini.runId))} />
        </>
      )}
      {cards && (
        <>
          <ContextCard small />
          <BlindCard which="haiku" />
          <BlindCard which="gemini" />
          {/* The next card grows out of the column totals. */}
          <Ghosts
            names={['lim-number']}
            rect={{ x: totalRect('R1').x, y: totalRect('R1').y, w: 600, h: 48 }}
          />
        </>
      )}
    </>
  );
}
