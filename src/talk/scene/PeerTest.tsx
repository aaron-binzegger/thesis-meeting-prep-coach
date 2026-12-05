import { CircleSlash, ClipboardCheck, MessageSquare, type LucideIcon } from 'lucide-react';
import { labels } from '../talk-content.ts';
import {
  PEER_BASELINE_RUN_ID,
  PEER_COACH_RUN_ID,
  peerCount,
  peerShare,
  peerTest,
  type PeerTest,
} from '../talk-data.ts';
import { PEER_CARD, PEER_DETAIL } from './layout.ts';
import { Obj } from './Obj.tsx';
import { detailLine } from './peerDetail.ts';
import styles from './scene.module.css';

type SegmentId = 'coach' | 'plainAi' | 'neither';

interface Segment {
  id: SegmentId;
  label: string;
  count: number;
  Icon: LucideIcon;
  /** Run ID of the sheet behind the answer (the link to the chat window and the demo). */
  runId?: string;
}

function segmentsOf(data: PeerTest): Segment[] {
  return [
    {
      id: 'coach',
      label: labels.peerCoach,
      count: data.coach,
      Icon: ClipboardCheck,
      runId: PEER_COACH_RUN_ID,
    },
    {
      id: 'plainAi',
      label: labels.peerPlainAi,
      count: data.plainAi,
      Icon: MessageSquare,
      runId: PEER_BASELINE_RUN_ID,
    },
    { id: 'neither', label: labels.peerNeither, count: data.neither, Icon: CircleSlash },
  ];
}

/** The small tag that keeps placeholder numbers off the stage (checked by --final). */
function PlaceholderTag({ data }: { data: PeerTest }) {
  if (data.status !== 'PLACEHOLDER') return null;
  return (
    <span className={styles.peerPlaceholder} data-peer-placeholder>
      Placeholder
    </span>
  );
}

/**
 * Beat P1: one horizontal bar, the Q3 answers of the blind comparison. The coach segment
 * carries the big number ("x of n"); every segment has an icon, the legend a word and the
 * count, never colour alone.
 */
export function PeerCard({ data = peerTest }: { data?: PeerTest }) {
  const segments = segmentsOf(data);
  const summary = segments.map((s) => `${s.label}: ${peerShare(s.count, data.n)}`).join(', ');
  return (
    <Obj name="x2card" rect={PEER_CARD} as="figure" className={styles.peerCard} data-peer>
      <PlaceholderTag data={data} />
      <figcaption className={styles.peerTop}>
        <span className={styles.peerBig} data-peer-big>
          {peerCount(data.coach, data.n)}
        </span>
        <span className={styles.peerN} data-peer-n>
          n = {data.n}
        </span>
      </figcaption>
      <Obj name="peer-bar" className={styles.peerBar} role="img" aria-label={summary}>
        {segments
          .filter((s) => s.count > 0)
          .map(({ id, count, Icon }) => (
            <span
              key={id}
              className={styles.peerSegment}
              data-segment={id}
              style={{ flexGrow: count }}
            >
              <Icon size={36} strokeWidth={2.4} aria-hidden="true" />
            </span>
          ))}
      </Obj>
      <ul className={styles.peerLegend} aria-hidden="true">
        {segments.map(({ id, label, count, Icon, runId }) => (
          <li key={id} data-segment={id}>
            <span className={styles.peerKey} data-segment={id}>
              <Icon size={26} strokeWidth={2.4} />
            </span>
            <span className={styles.peerLabel}>{label}</span>
            <strong className={styles.peerValue}>{peerShare(count, data.n)}</strong>
            {runId && <span className={styles.runId}>{runId}</span>}
          </li>
        ))}
      </ul>
    </Obj>
  );
}

/** Beat P2: the line that grows below the bar. */
export function PeerDetail() {
  const line = detailLine();
  if (!line) return null;
  return (
    <Obj name="peer-detail" rect={PEER_DETAIL} className={styles.peerDetail} data-peer-detail>
      <span className={styles.peerDetailLabel}>{line.label}</span>
      <strong className={styles.peerDetailValue}>{line.value}</strong>
    </Obj>
  );
}
