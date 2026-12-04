import { describe, expect, it } from 'vitest';
import { headingOf, indexOf, stationView, wordCount } from './beats.ts';
import { clockState, formatClock } from './clock.ts';
import {
  beats,
  blindSpotLabels,
  labels,
  sections,
  TALK_SECONDS,
  wallRowLabels,
  type StationId,
} from './talk-content.ts';
import { promptVersionOf } from './beats.ts';
import { chatReplay, mergeFullViews, promptDesign, unmergedBeats } from './talk-content.ts';
import { promptZooms, versionOrder, wallRows } from './talk-data.ts';

import contentSource from './talk-content.ts?raw';

const DRAFT = '// DRAFT – Aaron & Darvin rewrite';

describe('talk content (talk spec section 6)', () => {
  it('keeps every on-screen text at 6 words or fewer', () => {
    const texts = [
      ...beats.flatMap((b) => (b.caption ? [b.caption] : [])),
      ...Object.values(labels),
      ...wallRowLabels.map((r) => r.text),
    ];
    texts.forEach((text) => expect(wordCount(text), text).toBeLessThanOrEqual(6));
  });

  it('marks every station text and speaker note as a draft', () => {
    const drafts = contentSource.split(DRAFT).length - 1;
    const captions = beats.filter((b) => b.caption).length;
    // One marker per caption, notes block, label (except the spec-given one) and row label.
    expect(drafts).toBeGreaterThanOrEqual(
      captions + beats.length + Object.keys(labels).length - 1 + wallRowLabels.length,
    );
    beats.forEach((b) => expect(b.notes.startsWith('DRAFT'), b.id).toBe(true));
  });

  it('has unique beat ids and covers all eight stations', () => {
    expect(new Set(beats.map((b) => b.id)).size).toBe(beats.length);
    const stations: StationId[] = [
      'title',
      'demo',
      'chat',
      'promises',
      'versions',
      'wall',
      'limitations',
      'ending',
    ];
    stations.forEach((s) =>
      expect(
        beats.some((b) => b.station === s),
        s,
      ).toBe(true),
    );
  });

  it('has a beat for every part the stations show', () => {
    const refs: [StationId, string][] = [
      ['demo', 'luca'],
      ['demo', 'mia'],
      ['chat', 'input'],
      ['chat', 'stream'],
      ['chat', 'topics'],
      ['promises', 'rules'],
      ['promises', 'decisions'],
      ['promises', 'notes'],
      ['versions', 'baseline'],
      ['versions', 'R2'],
      ['versions', 'R2-drop'],
      ['versions', 'R2-rules'],
      ['versions', 'R2-note'],
      ['versions', 'R1-zoom'],
      ['versions', 'R3-zoom'],
      ['versions', 'R3.1-zoom'],
      ['wall', 'turn'],
      ['wall', 'flip'],
      ['wall', 'x2'],
      ['wall', 'peer'],
      ['limitations', 'row'],
      ['limitations', 'context'],
      ['limitations', 'blind-spot'],
      ['limitations', 'number'],
      ['limitations', 'scope'],
      ['ending', 'note'],
      ['ending', 'unfold'],
      ['ending', 'close'],
    ];
    refs.forEach(([station, ref]) => expect(indexOf(station, ref), ref).toBeGreaterThan(-1));
  });

  it('labels every row of the wall', () => {
    expect(wallRowLabels.map((r) => r.id)).toEqual(wallRows);
  });

  it('adds up the section targets to the 7:00 talk', () => {
    expect(sections.reduce((sum, s) => sum + s.targetSeconds, 0)).toBe(TALK_SECONDS);
    beats.forEach((b) => expect(sections.some((s) => s.id === b.section)).toBe(true));
  });
});

describe('chat window beats (talk spec revision 2, stage 2)', () => {
  it('runs demo → C0 → C1 → C2 → the three promise cards, each with a cue', () => {
    const from = indexOf('demo', 'mia');
    expect(beats.slice(from, from + 7).map((b) => `${b.station}:${b.ref}`)).toEqual([
      'demo:mia',
      'chat:input',
      'chat:stream',
      'chat:topics',
      'promises:rules',
      'promises:decisions',
      'promises:notes',
    ]);
    beats.filter((b) => b.station === 'chat').forEach((b) => expect(b.cue, b.id).toBeTruthy());
  });

  it('streams in about 6–8 s and names the model in the header', () => {
    expect(chatReplay.streamMs).toBeGreaterThanOrEqual(6000);
    expect(chatReplay.streamMs).toBeLessThanOrEqual(8000);
    expect(labels.chatModel).toContain('Haiku');
  });
});

describe('station views', () => {
  it('reveals parts of a station as their beats are reached', () => {
    const first = indexOf('promises', 'rules');
    const view = stationView('promises', first + 1);
    expect(view.status).toBe('active');
    expect(view.current).toBe('decisions');
    expect(view.reached('rules')).toBe(true);
    expect(view.reached('notes')).toBe(false);
    expect(stationView('promises', 0).status).toBe('before');
    expect(stationView('promises', beats.length - 1).status).toBe('after');
  });
});

describe('headings', () => {
  it('keep the last caption of a station until the next one', () => {
    expect(headingOf(indexOf('limitations', 'blind-spot'))).toBe(
      headingOf(indexOf('limitations', 'row')),
    );
    expect(headingOf(indexOf('promises', 'decisions'))).toBe(
      beats[indexOf('promises', 'decisions')]!.caption,
    );
    expect(headingOf(0)).toBeUndefined();
  });
});

describe('limitation 1 (talk spec revision 2, stage 3)', () => {
  it('shows the context, then the answers, each on its own click with a cue', () => {
    const refs = beats.filter((b) => b.station === 'limitations').map((b) => b.ref);
    expect(refs).toEqual(['row', 'context', 'blind-spot', 'number', 'scope']);
    ['context', 'blind-spot'].forEach((ref) =>
      expect(beats[indexOf('limitations', ref)]!.cue, ref).toBeTruthy(),
    );
  });

  it('keeps the context labels short and marked as drafts', () => {
    Object.values(blindSpotLabels).forEach((t) => expect(wordCount(t), t).toBeLessThanOrEqual(6));
    const block = contentSource.slice(contentSource.indexOf('export const blindSpotLabels'));
    expect(block.split(DRAFT).length - 1).toBe(Object.keys(blindSpotLabels).length);
  });
});

describe('presenter clock', () => {
  it('formats the countdown and the overtime', () => {
    expect(formatClock(420)).toBe('7:00');
    expect(formatClock(59.6)).toBe('0:59');
    expect(formatClock(-12)).toBe('-0:12');
  });

  it('is neutral, then yellow from 1:00, then red at 0:00', () => {
    expect(clockState(61)).toBe('neutral');
    expect(clockState(60)).toBe('warning');
    expect(clockState(1)).toBe('warning');
    expect(clockState(0)).toBe('over');
    expect(clockState(-30)).toBe('over');
  });
});

describe('prompt design beats (talk spec revision 2, section 4)', () => {
  const prompt = unmergedBeats.filter((b) => b.station === 'versions');

  it('has the 11 clicks of the spec, in order, each with a cue for the presenter', () => {
    expect(prompt.map((b) => b.ref)).toEqual([
      'baseline',
      'R1',
      'R1-zoom',
      'R2',
      'R2-drop',
      'R2-rules',
      'R2-note',
      'R3',
      'R3-zoom',
      'R3.1',
      'R3.1-zoom',
    ]);
    prompt.forEach((b) => expect(b.cue, b.id).toBeTruthy());
    expect(prompt.map((b) => b.zoom).filter(Boolean)).toEqual(Object.keys(promptZooms));
    prompt.forEach((b) => {
      if (b.zoom) expect(promptZooms[b.zoom]!.version).toBe(promptVersionOf(b));
    });
  });

  it('covers every version', () => {
    versionOrder.forEach((v) =>
      expect(beats.some((b) => b.station === 'versions' && promptVersionOf(b) === v)).toBe(true),
    );
  });

  it('merges the full views of R1, R3 and R3.1 into their zoom when the switch is on', () => {
    const merged = mergeFullViews(unmergedBeats);
    expect(unmergedBeats.length - merged.length).toBe(3);
    const refs = merged.filter((b) => b.station === 'versions').map((b) => b.ref);
    expect(refs).toEqual([
      'baseline',
      'R1-zoom',
      'R2',
      'R2-drop',
      'R2-rules',
      'R2-note',
      'R3-zoom',
      'R3.1-zoom',
    ]);
    // The caption of a merged full view moves on to its zoom.
    const zoom = merged.find((b) => b.ref === 'R3-zoom')!;
    expect(zoom.caption).toBe(unmergedBeats.find((b) => b.ref === 'R3')!.caption);
    expect(beats).toEqual(promptDesign.mergeFullViews ? merged : unmergedBeats);
  });
});
