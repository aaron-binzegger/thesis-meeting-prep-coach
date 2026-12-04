import { labels, peerTestDesign } from '../talk-content.ts';
import { peerShare, peerTest, type PeerTest } from '../talk-data.ts';

/** The one supporting line of beat P2 (`peerTestDesign.detail`), or null. */
export function detailLine(
  detail: (typeof peerTestDesign)['detail'] = peerTestDesign.detail,
  data: PeerTest = peerTest,
): { label: string; value: string } | null {
  switch (detail) {
    case 'q7':
      return data.q7Top
        ? {
            label: labels.peerQ7,
            value: `${data.q7Top.part} · ${peerShare(data.q7Top.count, data.n)}`,
          }
        : null;
    case 'q5':
      return data.q5
        ? {
            label: labels.peerQ5,
            value: `${labels.peerPlainAi} ${peerShare(data.q5.plainAi, data.n)} · ${labels.peerCoach} ${peerShare(data.q5.coach, data.n)}`,
          }
        : null;
    case 'q2q4':
      return data.q2Mean !== undefined && data.q4Mean !== undefined
        ? {
            label: labels.peerQ2Q4,
            value: `${data.q2Mean.toFixed(1)} → ${data.q4Mean.toFixed(1)} / 5`,
          }
        : null;
    default:
      return null;
  }
}
