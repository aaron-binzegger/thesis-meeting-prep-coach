import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { transitionCss } from '../morphs.ts';
import { isCameraMove } from '../beats.ts';
import { promptLines, sheetSize, SHEET_FONT } from '../prompt.ts';
import { beats, unmergedBeats } from '../talk-content.ts';
import {
  BLIND_SPOT,
  BLIND_SPOT_CONTEXT,
  prompts,
  promptZooms,
  R2_TEST_NOTE,
  runs,
} from '../talk-data.ts';
import { MotionContext } from './motion.ts';
import { Scene } from './Scene.tsx';
import { fullCamera, zoomBlocks, zoomCamera } from './promptSheet.ts';
import { CONTEXT_CARD, CONTEXT_CARD_SMALL, rowLabel } from './layout.ts';

const NOTE_FIELD = { x: 400, y: 800, w: 460, h: 200 };

/** Morph names in one beat's layout (the live app carries "app" on the demo beats). */
function namesAt(index: number, from = index - 1) {
  const beat = beats[index]!;
  const { container, unmount } = render(
    <MotionContext.Provider value="full">
      <Scene
        beat={beat}
        index={index}
        from={from >= 0 ? beats[from] : undefined}
        noteField={NOTE_FIELD}
      />
    </MotionContext.Provider>,
  );
  const all = [...container.querySelectorAll<HTMLElement>('[data-morph]')];
  const names = all.map((el) => el.dataset.morph!);
  const solid = all.filter((el) => !el.dataset.ghost).map((el) => el.dataset.morph!);
  unmount();
  if (beat.station === 'demo') {
    names.push('app');
    solid.push('app');
  }
  return { names, solid };
}

describe('the morph chain (talk spec revision 1, section 3)', () => {
  it('never uses one morph name twice in a beat', () => {
    beats.forEach((_, i) => {
      const { names } = namesAt(i);
      const dupes = names.filter((n, k) => names.indexOf(n) !== k);
      expect(dupes, beats[i]!.id).toEqual([]);
    });
    // Renders every beat (the chat answer word by word): slow in jsdom.
  }, 30000);

  it('carries at least one object from every beat into the next one', () => {
    for (let i = 0; i + 1 < beats.length; i++) {
      const a = namesAt(i).solid;
      const b = namesAt(i + 1, i);
      const shared = [...b.names].filter((n) => a.includes(n));
      expect(shared.length, `${beats[i]!.id} → ${beats[i + 1]!.id}`).toBeGreaterThan(0);
    }
  }, 30000);

  it('follows the object story', () => {
    const at = (id: string) => namesAt(beats.findIndex((b) => b.id === id));
    // Note → app input.
    expect(at('demo-luca').solid).toContain('note');
    // App → chat input: the app shrinks into the input field, the prompt moves up as the
    // message, the window stays.
    expect(at('chat-input').solid).toEqual(
      expect.arrayContaining(['app', 'chat', 'chat-input', 'chat-prompt']),
    );
    expect(at('chat-stream').solid).toEqual(expect.arrayContaining(['chat', 'chat-prompt']));
    expect(at('chat-stream').names).not.toContain('app');
    // Three red topics → three promise cards → three marks on the version card.
    expect(at('chat-topics').solid).toEqual(
      expect.arrayContaining(['chat', 'promise-1', 'promise-2', 'promise-3']),
    );
    expect(at('promise-rules').solid).toEqual(
      expect.arrayContaining(['chat', 'promise-1', 'promise-2', 'promise-3']),
    );
    expect(at('version-baseline').solid).toEqual(
      expect.arrayContaining(['promise-1', 'promise-2', 'promise-3', 'card']),
    );
    // Card → tile → the wall's columns grow out of the card's tile.
    expect(
      at(beats.filter((b) => b.station === 'versions').at(-1)!.id).names.filter((n) =>
        n.startsWith('wcol-'),
      ),
    ).toHaveLength(7);
    expect(at('wall-turn').names).toContain('card');
    // S4 row label → context card; S4 cells → Haiku vs Gemini (revision 2, stage 3).
    expect(at('limit-row').names).toContain('blind-context');
    expect(at('limit-context').solid).toEqual(
      expect.arrayContaining(['blind-context', 'blind-link']),
    );
    expect(at('limit-context').names).toEqual(
      expect.arrayContaining(['blind-haiku', 'blind-gemini']),
    );
    expect(at('limit-blind-spot').solid).toEqual(
      expect.arrayContaining(['blind-context', 'blind-haiku', 'blind-gemini', 'wcol-Gemini']),
    );
    expect(at('limit-number').names).toEqual(
      expect.arrayContaining(['blind-context', 'blind-haiku', 'blind-gemini']),
    );
    // Everything → note → sheet.
    expect(at('ending-note').solid).toContain('note');
    expect(at('ending-unfold').solid).toContain('note');
  });

  it('keeps the prompt sheet in place: top-anchored, same scale and width for R1–R3.1', () => {
    const sheet = (id: string) => {
      const i = beats.findIndex((b) => b.id === id);
      const { container, unmount } = render(
        <Scene beat={beats[i]!} index={i} from={beats[i - 1]} noteField={null} />,
      );
      const el = container.querySelector<HTMLElement>('[data-morph^="card"]')!;
      const out = { transform: el.style.transform, width: el.style.width };
      unmount();
      return out;
    };
    const full = ['version-r2', 'version-r2-note'].map(sheet);
    if (beats.some((b) => b.id === 'version-r1')) full.push(sheet('version-r1'));
    full.forEach((s) => expect(s).toEqual(full[0]));
    // The baseline is shown larger (readable); zooms move the camera.
    expect(sheet('version-baseline').transform).not.toBe(full[0]!.transform);
    expect(sheet('version-r2-rules').transform).not.toBe(full[0]!.transform);
  });

  it("shrinks a zoomed passage back into the next version's sheet", () => {
    const byRef = (ref: string) => unmergedBeats.find((b) => b.ref === ref)!;
    const css = transitionCss(byRef('R1-zoom'), byRef('R2'), { noteField: null });
    expect(css).toContain('::view-transition-old(card-zoom)');
    expect(css).toMatch(/scale\(0\.\d+\)/);
    // The wall takes the zoomed sheet too (sheet → tile).
    expect(namesAt(beats.findIndex((b) => b.id === 'wall-turn')).names).toContain('card-zoom');
  });

  it('only moves the camera within a version; between versions it morphs', () => {
    const byRef = (ref: string) => unmergedBeats.find((b) => b.ref === ref)!;
    expect(isCameraMove(byRef('R1'), byRef('R1-zoom'))).toBe(true);
    expect(isCameraMove(byRef('R2'), byRef('R2-drop'))).toBe(true);
    expect(isCameraMove(byRef('R1-zoom'), byRef('R2'))).toBe(false);
    expect(
      isCameraMove(
        byRef('R3.1-zoom'),
        beats.find((b) => b.id === 'wall-turn')!,
      ),
    ).toBe(false);
    // The promise marks flip when the version changes.
    expect(transitionCss(byRef('baseline'), byRef('R1'), { noteField: null })).toContain(
      'promise-1',
    );
  });

  it('keeps the fact sheet on R2 and drops it only on the click after', () => {
    const at = (ref: string) => {
      const i = beats.findIndex((b) => b.ref === ref);
      const { container, unmount } = render(
        <MotionContext.Provider value="full">
          <Scene beat={beats[i]!} index={i} from={beats[i - 1]} noteField={null} />
        </MotionContext.Provider>,
      );
      const sheet = container.querySelector<HTMLElement>('[data-morph="factsheet"]');
      const out = { shown: Boolean(sheet), drop: sheet?.dataset.drop, text: container.textContent };
      unmount();
      return out;
    };
    expect(at('R2')).toMatchObject({ shown: true, drop: 'false' });
    expect(at('R2-drop')).toMatchObject({ shown: true, drop: 'true' });
    expect(at('R2-rules').shown).toBe(false);
    expect(at('R2-note').text).toContain(R2_TEST_NOTE);
  });

  it('highlights new lines and dims everything outside the zoomed passage', () => {
    const i = beats.findIndex((b) => b.ref === 'R3.1-zoom');
    // Opened directly at the zoom (no auto-zoom from another version).
    const { container, unmount } = render(
      <Scene beat={beats[i]!} index={i} from={undefined} noteField={null} />,
    );
    const sheet = container.querySelector<HTMLElement>('[data-morph^="card"]')!;
    expect(sheet.dataset.zoomed).toBe('true');
    expect(sheet.querySelectorAll('[data-new]').length).toBeGreaterThan(0);
    expect(sheet).toHaveTextContent('Otherwise write no warning or privacy note at all.');
    unmount();
  });
});

describe('zoom targets (talk spec revision 2, sections 3 and 7)', () => {
  it.each(Object.keys(promptZooms))('zooms %s sharp and readable at 1280×720', (id) => {
    const zoom = promptZooms[id]!;
    const lines = promptLines(prompts[zoom.version]);
    // Both common monospace widths (Consolas ≈ 0.55 em, Cascadia ≈ 0.6 em).
    [0.55, 0.6].forEach((charEm) => {
      const camera = zoomCamera(lines, zoomBlocks(lines, id), charEm);
      // Never scaled up (sharp), and at least 18 px on a 1280 × 720 screen.
      expect(camera.scale).toBeLessThanOrEqual(1);
      expect(SHEET_FONT * camera.scale * (1280 / 1920)).toBeGreaterThanOrEqual(18);
    });
  });

  it('shows the full baseline prompt readable at 1280×720', () => {
    const lines = promptLines(prompts.baseline);
    [0.55, 0.6].forEach((charEm) => {
      const camera = fullCamera('baseline', sheetSize(lines.length, charEm), charEm);
      expect(SHEET_FONT * camera.scale * (1280 / 1920)).toBeGreaterThanOrEqual(18);
    });
  });
});

describe('the wall morph', () => {
  it('flips the wall column by column', () => {
    const turn = beats.find((b) => b.id === 'wall-turn')!;
    const flip = beats.find((b) => b.id === 'wall-flip')!;
    const css = transitionCss(turn, flip, { noteField: null });
    expect(css).toContain('::view-transition-old(wcol-baseline)');
    expect(css).toContain('::view-transition-new(wcol-Gemini)');
    expect(transitionCss(flip, turn, { noteField: null })).not.toContain('morph-fade-in');
  });
});

describe('limitation 1: context, then answers (revision 2, stage 3)', () => {
  const show = (id: string) => {
    const i = beats.findIndex((b) => b.id === id);
    return render(<Scene beat={beats[i]!} index={i} from={beats[i - 1]} noteField={null} />);
  };

  it('shows the two S4 lines verbatim with the doubt and the decision marked', () => {
    const { container } = show('limit-context');
    const card = container.querySelector('[data-morph="blind-context"]')!;
    const { decision, doubt } = BLIND_SPOT_CONTEXT;
    expect(card).toHaveTextContent(decision.lines.join(' '));
    expect(card).toHaveTextContent(doubt.lines.join(' '));
    const marks = [...card.querySelectorAll('mark')].map((m) => m.textContent);
    expect(marks).toEqual([decision.mark, doubt.mark]);
    expect(card.querySelector('[data-morph="blind-link"]')).not.toBeNull();
    // The answers are not there yet.
    expect(container.querySelector('[data-morph="blind-gemini"]')).toHaveAttribute('data-ghost');
  });

  it('keeps the red S4 row in view above the context card', () => {
    expect(CONTEXT_CARD.y).toBeGreaterThanOrEqual(rowLabel('S4').y + rowLabel('S4').h);
    // On L2 it is the same card, only smaller (no reflow during the morph).
    expect(CONTEXT_CARD_SMALL.w / CONTEXT_CARD.w).toBeCloseTo(
      CONTEXT_CARD_SMALL.h / CONTEXT_CARD.h,
    );
  });

  it('marks Gemini (R3.1-P4) and leaves a dashed slot for Haiku (R3.1-S4b)', () => {
    const { container } = show('limit-blind-spot');
    const haiku = container.querySelector('[data-morph="blind-haiku"]')!;
    const gemini = container.querySelector('[data-morph="blind-gemini"]')!;
    expect(haiku).toHaveTextContent('R3.1-S4b');
    expect(haiku).toHaveTextContent(BLIND_SPOT.haiku.text);
    expect(haiku).toHaveTextContent('missed');
    expect(haiku.querySelector('mark')).toBeNull();
    expect(gemini).toHaveTextContent('R3.1-P4');
    expect(gemini).toHaveTextContent('caught');
    expect(gemini.querySelector('mark')).toHaveTextContent(BLIND_SPOT.mark);
    expect(container).not.toHaveTextContent('R3.1-S5:');
    // Three objects in front: the context card and the two answers.
    expect(container.querySelectorAll('figure')).toHaveLength(3);
  });
});

describe('the wall (talk spec revision 1, section 6)', () => {
  it('shows all 39 runs as tiles, flipped to Pass / Fail with a word, not colour alone', () => {
    const i = beats.findIndex((b) => b.id === 'wall-flip');
    const { container } = render(
      <Scene beat={beats[i]!} index={i} from={beats[i - 1]} noteField={null} />,
    );
    const tiles = [...container.querySelectorAll<HTMLElement>('[data-tile]')];
    expect(tiles).toHaveLength(39);
    tiles.forEach((tile) => {
      const run = runs.find((r) => r.id === tile.dataset.tile)!;
      expect(tile).toHaveTextContent(run.pass ? 'Pass' : 'Fail');
      expect(tile).toHaveTextContent(run.id);
    });
    expect(container).toHaveTextContent('7/10');
    expect(container).toHaveTextContent('2/2');
  });
});
