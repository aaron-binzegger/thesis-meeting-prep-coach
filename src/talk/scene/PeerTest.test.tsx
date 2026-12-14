import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { transitionCss } from '../morphs.ts';
import { beats, labels, unmergedBeats } from '../talk-content.ts';
import { peerShare, peerTest, Q7_PARTS, type PeerTest } from '../talk-data.ts';
import { MotionContext } from './motion.ts';
import { PeerCard } from './PeerTest.tsx';
import { detailLine } from './peerDetail.ts';
import { Scene } from './Scene.tsx';

import css from './scene.module.css?raw';

const sample = (over: Partial<PeerTest> = {}): PeerTest => ({
  status: 'final',
  n: 7,
  coach: 5,
  plainAi: 1,
  neither: 1,
  ...over,
});

function card(data: PeerTest) {
  return render(<PeerCard data={data} />);
}

/** Font size of a CSS module class in stage pixels. */
const fontSize = (cls: string) =>
  Number(new RegExp(`\\.${cls} \\{[^}]*font-size: (\\d+)px`).exec(css)?.[1]);

describe('peer test bar (talk spec revision 2, stage 4, P1)', () => {
  it('shows counts, never percentages, below n = 10, and no decimals', () => {
    const { container, unmount } = card(sample());
    expect(container.querySelector('[data-peer-big]')).toHaveTextContent('5 of 7');
    expect(container).toHaveTextContent('1 of 7');
    expect(container.querySelector('[data-peer-placeholder]')).toBeNull();
    const numbers = [...container.querySelectorAll('[data-peer-big], li strong')].map(
      (el) => el.textContent,
    );
    expect(numbers).toEqual(['5 of 7', '5 of 7', '1 of 7', '1 of 7']);
    numbers.forEach((n) => expect(n).not.toMatch(/%|\d\.\d/));
    unmount();
    expect(peerShare(8, 12)).toBe('67 %');
    expect(peerShare(3, 9)).toBe('3 of 9');
  });

  it('always shows n', () => {
    const { container, unmount } = card(sample({ n: 12, coach: 8, plainAi: 3, neither: 1 }));
    expect(container.querySelector('[data-peer-n]')).toHaveTextContent('n = 12');
    expect(container.querySelector('[data-peer-big]')).toHaveTextContent('8 of 12');
    unmount();
  });

  it('gives every segment an icon and every answer a word and its count, not colour alone', () => {
    const { container, unmount } = card(sample());
    const segments = [
      ...container.querySelectorAll<HTMLElement>('[data-peer] [role="img"] > span'),
    ];
    expect(segments.map((s) => s.dataset.segment)).toEqual(['coach', 'plainAi', 'neither']);
    segments.forEach((s) => expect(s.querySelector('svg')).not.toBeNull());
    const legend = [...container.querySelectorAll('li')].map((li) => li.textContent);
    expect(legend[0]).toContain(labels.peerCoach);
    expect(legend[1]).toContain(labels.peerPlainAi);
    expect(legend[2]).toContain(labels.peerNeither);
    // Screen readers get the whole bar in words.
    expect(container.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe(
      `${labels.peerCoach}: 5 of 7, ${labels.peerPlainAi}: 1 of 7, ${labels.peerNeither}: 1 of 7`,
    );
    unmount();
  });

  it('links the plain AI sheet to the chat window run (B-S2)', () => {
    const { container, unmount } = card(sample());
    expect(container.querySelectorAll('li')[1]).toHaveTextContent('B-S2');
    unmount();
  });

  it('is readable at 1280×720: number ≥ 40 px, labels ≥ 18 px', () => {
    const at720 = (px: number) => (px * 720) / 1080;
    expect(at720(fontSize('peerBig'))).toBeGreaterThanOrEqual(40);
    ['peerLabel', 'peerValue', 'peerN', 'peerDetailLabel', 'peerDetailValue'].forEach((c) =>
      expect(at720(fontSize(c)), c).toBeGreaterThanOrEqual(18),
    );
  });

  it('keeps the numbers consistent', () => {
    expect(peerTest.coach + peerTest.plainAi + peerTest.neither).toBe(peerTest.n);
    if (peerTest.q7Top) {
      expect(Q7_PARTS).toContain(peerTest.q7Top.part);
      expect(peerTest.q7Top.count).toBeLessThanOrEqual(peerTest.n);
    }
    if (peerTest.q5) {
      expect(Object.values(peerTest.q5).reduce((a, b) => a + b, 0)).toBe(peerTest.n);
    }
  });
});

describe('peer test morph', () => {
  const byId = (id: string) => unmergedBeats.find((b) => b.id === id)!;

  it('turns the X2 card into the peer test card', () => {
    const i = beats.findIndex((b) => b.id === 'wall-peer');
    const { container, unmount } = render(
      <MotionContext.Provider value="full">
        <Scene beat={beats[i]!} index={i} from={beats[i - 1]} noteField={null} />
      </MotionContext.Provider>,
    );
    const peer = container.querySelector('[data-peer]') as HTMLElement;
    expect(peer.dataset.morph).toBe('x2card');
    unmount();
    const css = transitionCss(byId('wall-x2'), byId('wall-peer'), { noteField: null });
    expect(css).toContain('::view-transition-new(peer-bar)');
    expect(css).toContain('::view-transition-old(x2card)');
  });

  it('grows exactly one line on P2', () => {
    expect(detailLine('off')).toBeNull();
    const d = sample({ q7Top: { part: 'Verify first', count: 4 }, q2Mean: 2.25, q4Mean: 4 });
    expect(detailLine('q7', d)).toEqual({ label: labels.peerQ7, value: 'Verify first · 4 of 7' });
    expect(detailLine('q2q4', d)?.value).toBe('2.3 → 4.0 / 5');
    expect(detailLine('q5', d)).toBeNull();
    const css = transitionCss(byId('wall-peer'), byId('wall-peer-detail'), { noteField: null });
    expect(css).toContain('::view-transition-new(peer-detail)');
  });
});

describe('peer test placeholder tag', () => {
  it('shows the tag exactly while the numbers are placeholders', () => {
    const i = beats.findIndex((b) => b.id === 'wall-peer');
    const { container, unmount } = render(
      <Scene beat={beats[i]!} index={i} from={beats[i - 1]} noteField={null} />,
    );
    const tag = container.querySelector('[data-peer-placeholder]');
    unmount();
    expect(Boolean(tag)).toBe(peerTest.status === 'PLACEHOLDER');
    expect(peerTest.status).toBe('final');
  });
});
