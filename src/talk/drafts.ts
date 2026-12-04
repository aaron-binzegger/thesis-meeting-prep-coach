/**
 * The DRAFT list (talk spec revision 2, stage 4, B2): every content key in talk-content.ts
 * that is still marked `// DRAFT – Aaron & Darvin rewrite`, grouped by talk section.
 * Aaron and Darvin write these texts themselves (HSLU rule: no AI-written slide text).
 * `npm run talk:check -- --final` fails while this list is not empty.
 */
import type { SectionId } from './talk-content.ts';

export const DRAFT_MARK = '// DRAFT – Aaron & Darvin rewrite';

export interface DraftEntry {
  /** Talk section the text belongs to. */
  section: SectionId;
  /** Where it is: "labels.chatModel", "beat wall-peer · caption", "wallRowLabels S4", … */
  key: string;
  /** The current draft text (first line, shortened). */
  text: string;
}

/** Which section a fixed label is seen in. */
const LABEL_SECTIONS: Record<string, SectionId> = {
  projectName: 'scene',
  presenters: 'scene',
  chatModel: 'transition',
  chatReply: 'transition',
  chatSend: 'transition',
  promiseRules: 'transition',
  promiseDecisions: 'transition',
  promiseNotes: 'transition',
  kept: 'design',
  broken: 'design',
  factSheet: 'design',
  testNote: 'design',
  promptOf: 'design',
  newLine: 'design',
  output: 'design',
  pass: 'evaluation',
  fail: 'evaluation',
  notTested: 'evaluation',
  peerCoach: 'evaluation',
  peerPlainAi: 'evaluation',
  peerNeither: 'evaluation',
  peerQ7: 'evaluation',
  peerQ5: 'evaluation',
  peerQ2Q4: 'evaluation',
  missed: 'limitations',
  caught: 'limitations',
  liveDemo: 'ending',
  repo: 'ending',
};

const BLOCK_SECTIONS: Record<string, SectionId> = {
  wallRowLabels: 'evaluation',
  blindSpotLabels: 'limitations',
};

const short = (text: string) => {
  const one = text.replace(/\\n/g, ' ').replace(/\s+/g, ' ').trim();
  return one.length > 90 ? `${one.slice(0, 89)}…` : one;
};

/** First string literal on or after line `i` (the value of a property). */
function valueFrom(lines: string[], i: number): string {
  for (let k = i; k < Math.min(lines.length, i + 3); k++) {
    const m = /(['"`])((?:\\.|(?!\1).)*)\1/.exec(lines[k]!.replace(/^\s*\w+:\s*$/, ''));
    if (m) return m[2]!.replace(/\\n/g, ' ').replace(/\\(.)/g, '$1');
  }
  return '';
}

/** Parses the source of talk-content.ts. */
export function draftEntries(source: string): DraftEntry[] {
  const lines = source.replace(/\r/g, '').split('\n');
  const entries: DraftEntry[] = [];
  let block = '';
  let beatId = '';
  let beatSection: SectionId | undefined;
  lines.forEach((line, i) => {
    const top = /^export const (\w+)|^const (\w+)/.exec(line);
    if (top) block = top[1] ?? top[2]!;
    const id = /^ {4}id: '([^']+)'/.exec(line);
    if (id) {
      beatId = id[1]!;
      beatSection = undefined;
      // The section line follows within the beat.
      for (let k = i; k < i + 6; k++) {
        const s = /^ {4}section: '([^']+)'/.exec(lines[k] ?? '');
        if (s) beatSection = s[1] as SectionId;
      }
    }
    if (!line.trim().startsWith(DRAFT_MARK)) return;
    const next = lines[i + 1] ?? '';
    const prop = /^\s*(\w+):/.exec(next)?.[1];
    if (block === 'labels' && prop) {
      entries.push({
        section: LABEL_SECTIONS[prop] ?? 'scene',
        key: `labels.${prop}`,
        text: short(valueFrom(lines, i + 1)),
      });
    } else if (block === 'blindSpotLabels' && prop) {
      entries.push({
        section: BLOCK_SECTIONS[block]!,
        key: `blindSpotLabels.${prop}`,
        text: short(valueFrom(lines, i + 1)),
      });
    } else if (block === 'wallRowLabels') {
      const row = /id: '([^']+)', text: '([^']*)'/.exec(next);
      entries.push({
        section: BLOCK_SECTIONS[block]!,
        key: `wallRowLabels ${row?.[1] ?? '?'}`,
        text: row?.[2] ?? '',
      });
    } else if (block === 'allBeats' && prop && beatSection) {
      entries.push({
        section: beatSection,
        key: `beat ${beatId} · ${prop}`,
        text: short(valueFrom(lines, i + 1)),
      });
    } else {
      entries.push({ section: 'scene', key: `? line ${i + 2}`, text: short(next) });
    }
  });
  return entries;
}

/** Speaker notes that still start with "DRAFT" (also when the comment marker was removed). */
export function draftNotes(beats: { id: string; notes: string }[]): string[] {
  return beats.filter((b) => b.notes.startsWith('DRAFT')).map((b) => b.id);
}

/** The DRAFT list as a Markdown checklist, grouped by section in talk order. */
export function draftChecklist(
  entries: DraftEntry[],
  sections: { id: SectionId; title: string }[],
): string {
  return sections
    .map((s) => {
      const items = entries.filter((e) => e.section === s.id);
      if (!items.length) return '';
      return [
        `### ${s.title} (${items.length})`,
        ...items.map((e) => `- [ ] \`${e.key}\`: “${e.text}”`),
      ].join('\n');
    })
    .filter(Boolean)
    .join('\n\n');
}
