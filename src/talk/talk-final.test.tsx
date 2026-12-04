import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { draftChecklist, draftEntries, draftNotes } from './drafts.ts';
import { beats, sections, unmergedBeats } from './talk-content.ts';
import { peerTest } from './talk-data.ts';
import { Scene } from './scene/Scene.tsx';

import contentSource from './talk-content.ts?raw';

/**
 * The final check (talk spec revision 2, stage 4): `npm run talk:check -- --final` runs
 * this file with VITE_TALK_FINAL=1. Then it fails while the peer test placeholder tag is
 * on the slide or any DRAFT text is left. Without --final only the always-on checks run.
 */
const FINAL = import.meta.env.VITE_TALK_FINAL === '1';

function peerSlide() {
  const i = beats.findIndex((b) => b.id === 'wall-peer');
  const { container, unmount } = render(
    <Scene beat={beats[i]!} index={i} from={beats[i - 1]} noteField={null} />,
  );
  const tag = container.querySelector('[data-peer-placeholder]');
  unmount();
  return { tag };
}

describe('final check: the peer test placeholder', () => {
  it('shows the placeholder tag exactly while the numbers are placeholders', () => {
    expect(Boolean(peerSlide().tag)).toBe(peerTest.status === 'PLACEHOLDER');
  });

  it.runIf(FINAL)('--final: no placeholder tag on the peer test slide', () => {
    expect(peerTest.status, 'peerTest.status in src/talk/talk-data.ts').toBe('final');
    expect(peerSlide().tag).toBeNull();
  });
});

describe('final check: DRAFT texts (B2)', () => {
  const entries = draftEntries(contentSource);

  it('finds every DRAFT marker and knows its section', () => {
    expect(entries.filter((e) => e.key.startsWith('?'))).toEqual([]);
    // Every speaker note that still starts with "DRAFT" is in the list.
    draftNotes(unmergedBeats).forEach((id) =>
      expect(
        entries.some((e) => e.key === `beat ${id} · notes`),
        id,
      ).toBe(true),
    );
  });

  it.runIf(FINAL)('--final: no DRAFT text left', () => {
    const list = draftChecklist(entries, sections);
    expect(entries.length, `Still marked DRAFT in src/talk/talk-content.ts:\n\n${list}\n`).toBe(0);
    expect(draftNotes(unmergedBeats), 'speaker notes that start with "DRAFT"').toEqual([]);
  });
});
