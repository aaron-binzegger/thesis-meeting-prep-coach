import { beats, sections, type Beat, type Section, type StationId } from './talk-content.ts';
import { versionOrder, type VersionId } from './talk-data.ts';

export const BEAT_COUNT = beats.length;

export function clampBeat(index: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.min(BEAT_COUNT - 1, Math.max(0, Math.trunc(index)));
}

export function getBeat(index: number): Beat {
  return beats[clampBeat(index)]!;
}

export function sectionOf(beat: Beat): Section {
  return sections.find((s) => s.id === beat.section)!;
}

/** Index of the beat that shows `ref` of `station`, or -1. */
export function indexOf(station: StationId, ref: string): number {
  return beats.findIndex((b) => b.station === station && b.ref === ref);
}

export type StationStatus = 'before' | 'active' | 'after';

export interface StationView {
  status: StationStatus;
  /** The current beat's ref while the station is active. */
  current: string | undefined;
  /** True once the beat with this ref has been reached (stays true on later beats). */
  reached: (ref: string) => boolean;
}

/** What a station should show at the current beat. */
export function stationView(station: StationId, current: number): StationView {
  const indices = beats.flatMap((b, i) => (b.station === station ? [i] : []));
  const first = indices[0] ?? Infinity;
  const last = indices[indices.length - 1] ?? -Infinity;
  const status: StationStatus = current < first ? 'before' : current > last ? 'after' : 'active';
  return {
    status,
    current: status === 'active' ? beats[current]?.ref : undefined,
    reached: (ref) => {
      const i = indexOf(station, ref);
      return i >= 0 && current >= i;
    },
  };
}

/** Caption of a station's beat (draft text from talk-content.ts). */
export function captionOf(station: StationId, ref: string): string | undefined {
  return beats.find((b) => b.station === station && b.ref === ref)?.caption;
}

export function wordCount(text: string): number {
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/**
 * The heading on screen at a beat: its own caption, or the last caption of its station
 * (so the heading stays put while a station builds up).
 */
export function headingOf(index: number): string | undefined {
  const beat = getBeat(index);
  for (let i = clampBeat(index); i >= 0; i--) {
    const b = beats[i]!;
    if (b.station !== beat.station) break;
    if (b.caption) return b.caption;
  }
  return undefined;
}

/** True when `ref` of `station` has been reached at beat `index` (within that station). */
export function reachedAt(index: number, station: StationId, ref: string): boolean {
  return stationView(station, index).reached(ref);
}

/**
 * The prompt version a beat of the versions station shows: its ref up to the first "-"
 * ("R3.1-zoom" → "R3.1").
 */
export function promptVersionOf(beat: Beat): VersionId {
  const version = beat.ref.split('-')[0] as VersionId;
  if (!versionOrder.includes(version)) throw new Error(`No prompt version in ref ${beat.ref}`);
  return version;
}

/** Same version on both beats: the sheet stays, only the camera moves (no morph). */
export function isCameraMove(from: Beat, to: Beat): boolean {
  return (
    from.station === 'versions' &&
    to.station === 'versions' &&
    promptVersionOf(from) === promptVersionOf(to)
  );
}
