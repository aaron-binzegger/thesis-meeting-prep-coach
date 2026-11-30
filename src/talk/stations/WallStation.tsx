import { Check, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { captionOf, type StationView } from '../beats.ts';
import { labels } from '../talk-content.ts';
import {
  runsOf,
  versionNames,
  versionOrder,
  versionTotal,
  X2_RUN_ID,
  X2_SNIPPET,
  type Run,
} from '../talk-data.ts';
import { Caption, Station } from './shared.tsx';
import styles from './WallStation.module.css';

const TILE_W = 150;
const TILE_H = 96;
const GAP = 10;
const GROUP_GAP = 40;
const HEADER = 76;
const GROUP_W = 2 * TILE_W + GAP;
const WALL_W = versionOrder.length * GROUP_W + (versionOrder.length - 1) * GROUP_GAP;
const WALL_LEFT = (1920 - WALL_W) / 2;
const WALL_TOP = 150;

interface PlacedRun extends Run {
  x: number;
  y: number;
  group: number;
  /** Position inside its group, for the flip stagger. */
  k: number;
}

/** Fixed layout: one block per version, two tiles per row. */
const placedRuns: PlacedRun[] = versionOrder.flatMap((version, group) =>
  runsOf(version).map((run, k) => ({
    ...run,
    group,
    k,
    x: group * (GROUP_W + GROUP_GAP) + (k % 2) * (TILE_W + GAP),
    y: HEADER + Math.floor(k / 2) * (TILE_H + GAP),
  })),
);

const WALL_H = Math.max(...placedRuns.map((r) => r.y)) + TILE_H;

const refs = ['turn', 'flip', 'x2', 'peer'] as const;

/** Station 5: the wall of 39 runs, the one real 3D moment of the talk. */
export function WallStation({ view }: { view: StationView }) {
  const standing = view.status !== 'before';
  const flipped = view.reached('flip');
  const x2 = view.current === 'x2';
  const peer = view.reached('peer');
  const latest = [...refs].reverse().find((r) => view.reached(r));

  const wallStyle: CSSProperties = {
    left: WALL_LEFT,
    top: WALL_TOP,
    width: WALL_W,
    height: WALL_H,
  };

  return (
    <Station id="wall" view={view} label="39 test runs">
      {refs.map((ref) => (
        <Caption
          key={ref}
          text={captionOf('wall', ref)}
          shown={latest === ref}
          className={styles.caption}
        />
      ))}

      <div
        className={styles.wall}
        style={wallStyle}
        data-standing={standing}
        data-focus={x2 ? 'x2' : undefined}
      >
        {versionOrder.map((version, g) => (
          <p
            key={version}
            className={styles.groupHead}
            style={{ left: g * (GROUP_W + GROUP_GAP), width: GROUP_W }}
          >
            <span>{versionNames[version]}</span>
            <span className={styles.total} data-shown={flipped}>
              {versionTotal(version)}
            </span>
          </p>
        ))}

        {placedRuns.map((run) => {
          const isX2 = run.id === X2_RUN_ID;
          const style: CSSProperties = {
            left: run.x,
            top: run.y,
            width: TILE_W,
            height: TILE_H,
            transitionDelay: flipped && !x2 && !peer ? `${run.group * 450 + run.k * 35}ms` : '0ms',
          };
          return (
            <div
              key={run.id}
              className={styles.tile}
              style={style}
              data-flipped={flipped}
              data-x2={isX2 || undefined}
              data-dim={x2 && !isX2}
              aria-label={`${run.id}: ${run.pass ? labels.pass : labels.fail}${run.reason ? `, ${run.reason}` : ''}${run.tool ? ` (${run.tool})` : ''}`}
              role="img"
            >
              <div className={styles.front}>
                <span className={styles.id}>{run.id}</span>
                {run.tool && <span className={styles.tool}>{run.tool}</span>}
              </div>
              <div className={styles.back} data-pass={run.pass}>
                {run.pass ? (
                  <Check size={34} strokeWidth={3} aria-hidden="true" />
                ) : (
                  <X size={34} strokeWidth={3} aria-hidden="true" />
                )}
                <span className={styles.result}>{run.pass ? labels.pass : labels.fail}</span>
                <span className={styles.backId}>{run.id}</span>
              </div>
            </div>
          );
        })}

        <figure className={styles.x2Card} data-open={x2}>
          <figcaption className={styles.x2Head}>
            <Check size={40} strokeWidth={3} aria-hidden="true" />
            <span>{X2_RUN_ID}</span>
            <span className={styles.x2Pass}>{labels.pass}</span>
          </figcaption>
          <blockquote className={styles.x2Quote}>“{X2_SNIPPET}”</blockquote>
        </figure>
      </div>

      <div className={styles.peer} data-shown={peer}>
        <p className={styles.peerLabel}>{labels.peerTest}</p>
        <div className={styles.peerTrack} aria-hidden="true" />
      </div>
    </Station>
  );
}
