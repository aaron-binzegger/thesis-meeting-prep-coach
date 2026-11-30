import { describe, expect, it } from 'vitest';
import { indexOf, stationView, wordCount } from './beats.ts';
import {
  beatCameras,
  cameraTransform,
  flightDuration,
  interpolateCamera,
  stationCenter,
  versionOrderRefs,
} from './camera.ts';
import { clockState, formatClock } from './clock.ts';
import { beats, labels, sections, TALK_SECONDS, type StationId } from './talk-content.ts';

import contentSource from './talk-content.ts?raw';

const DRAFT = '// DRAFT – Aaron & Darvin rewrite';

describe('talk content (talk spec section 6)', () => {
  it('keeps every on-screen text at 6 words or fewer', () => {
    const texts = [
      ...beats.flatMap((b) => (b.caption ? [b.caption] : [])),
      ...Object.values(labels),
    ];
    texts.forEach((text) => expect(wordCount(text), text).toBeLessThanOrEqual(6));
  });

  it('marks every station text and speaker note as a draft', () => {
    const drafts = contentSource.split(DRAFT).length - 1;
    const captions = beats.filter((b) => b.caption).length;
    // One marker per caption, one per notes block, one per label (except the spec-given one).
    expect(drafts).toBeGreaterThanOrEqual(captions + beats.length + Object.keys(labels).length - 1);
    beats.forEach((b) => expect(b.notes.startsWith('DRAFT'), b.id).toBe(true));
  });

  it('has unique beat ids and covers all eight stations', () => {
    expect(new Set(beats.map((b) => b.id)).size).toBe(beats.length);
    const stations: StationId[] = [
      'title',
      'demo',
      'compare',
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
      ['compare', 'sheets'],
      ['compare', 'topics'],
      ['promises', 'rules'],
      ['promises', 'decisions'],
      ['promises', 'notes'],
      ...versionOrderRefs.map((r): [StationId, string] => ['versions', r]),
      ['wall', 'turn'],
      ['wall', 'flip'],
      ['wall', 'x2'],
      ['wall', 'peer'],
      ['limitations', 'blind-spot'],
      ['limitations', 'number'],
      ['limitations', 'scope'],
      ['ending', 'unfold'],
      ['ending', 'close'],
    ];
    refs.forEach(([station, ref]) => expect(indexOf(station, ref), ref).toBeGreaterThan(-1));
  });

  it('adds up the section targets to the 7:00 talk', () => {
    expect(sections.reduce((sum, s) => sum + s.targetSeconds, 0)).toBe(TALK_SECONDS);
    beats.forEach((b) => expect(sections.some((s) => s.id === b.section)).toBe(true));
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

describe('camera', () => {
  it('holds the live demo flat and full-size, so the app is crisp and clickable', () => {
    beats.forEach((b, i) => {
      if (b.station !== 'demo') return;
      expect(beatCameras[i]).toEqual({ ...stationCenter.demo, z: 0, zoom: 1, rx: 0, rz: 0 });
    });
  });

  it('starts and ends a flight exactly on the beats and pulls back in between', () => {
    const a = beatCameras[0]!;
    const b = beatCameras[indexOf('wall', 'turn')]!;
    expect(interpolateCamera(a, b, 0)).toEqual(a);
    const end = interpolateCamera(a, b, 1);
    expect(end.x).toBeCloseTo(b.x);
    expect(end.zoom).toBeCloseTo(b.zoom);
    const mid = interpolateCamera(a, b, 0.5);
    expect(mid.zoom).toBeLessThan(Math.min(a.zoom, b.zoom));
    expect(flightDuration(a, b)).toBeGreaterThan(flightDuration(a, a));
  });

  it('returns to the title spot for the ending', () => {
    expect(stationCenter.ending).toEqual(stationCenter.title);
    expect(cameraTransform(beatCameras[0]!, 1)).toContain('translate3d');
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
