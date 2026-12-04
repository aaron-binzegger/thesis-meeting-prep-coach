import { describe, expect, it } from 'vitest';
import { getScenario, getSheet } from '../data/index.ts';
import {
  B_S2_INVENTED_TOPICS,
  BLIND_SPOT,
  BLIND_SPOT_CONTEXT,
  columnTotal,
  R2_TEST_NOTE,
  runs,
  wallCell,
  wallColumns,
  wallRows,
  THREAD_SCENARIO_ID,
  versionOrder,
  versionSnippets,
  versionTotal,
  X2_SNIPPET,
  type Run,
} from './talk-data.ts';

import { findBlock, normalise, promptLines, quotedVerbatim } from './prompt.ts';
import { prompts, promptFileNames, promptZooms, previousVersion } from './talk-data.ts';
import spec from '../../docs/talk/Talk Spec - Presentation Mode.md?raw';
import revision from '../../docs/talk/Talk Spec - Revision 1 (Morph).md?raw';

const sources = import.meta.glob<string>('../../data-source/{coach,baseline}/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});
const source = (runId: string) =>
  Object.entries(sources).find(([path]) => path.endsWith(`/${runId}.md`))?.[1];

/** Rows of the appendix A table in the talk spec. */
function appendixA(): { version: string; id: string; pass: boolean; reason: string }[] {
  const section = spec.slice(spec.indexOf('## Appendix A'), spec.indexOf('## Appendix B'));
  return section
    .split('\n')
    .filter((line) => /^\|\s*(Baseline|R\d)/.test(line))
    .map((line) => {
      const [version, id, result, reason] = line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim());
      return { version: version!, id: id!, pass: result === '✅', reason: reason! };
    });
}

describe('wall data (talk spec appendix A)', () => {
  it('has exactly the 39 runs of appendix A, in order, with the same results and reasons', () => {
    const rows = appendixA();
    expect(rows).toHaveLength(39);
    expect(runs).toHaveLength(39);
    rows.forEach((row, i) => {
      const run = runs[i] as Run;
      expect(run.id).toBe(row.id);
      expect(run.pass).toBe(row.pass);
      expect(run.reason).toBe(row.reason);
      expect(row.version.startsWith(run.version === 'baseline' ? 'Baseline' : run.version)).toBe(
        true,
      );
      const tool = /\((ChatGPT|Gemini)\)/.exec(row.version)?.[1];
      expect(run.tool).toBe(tool);
    });
  });

  it('matches the totals line of appendix A', () => {
    expect(versionOrder.map(versionTotal)).toEqual(['1/7', '4/5', '3/4', '6/9', '10/14']);
    expect(spec).toContain('Baseline 1/7 · R1 4/5 · R2 3/4 · R3 6/9 · R3.1 10/14');
  });

  it('has unique run ids', () => {
    expect(new Set(runs.map((r) => r.id)).size).toBe(runs.length);
  });
});

describe('wall matrix (talk spec revision 1, section 6)', () => {
  const table = revision
    .slice(revision.indexOf('## 6.'), revision.indexOf('**Details:**'))
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .map((line) =>
      line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.replace(/\*\*/g, '').trim()),
    );

  it('places every run in the same cell, with the same result, as the table', () => {
    const header = table[0]!;
    const columns = header.slice(1).map((h) => h.replace(/ \(R3\.1\)$/, ''));
    expect(columns).toEqual(wallColumns.map((c) => (c.id === 'baseline' ? 'Baseline' : c.id)));
    const placed: string[] = [];
    table
      .filter((row) => /^[SX]\d/.test(row[0]!))
      .forEach((row) => {
        const rowId = row[0]!.slice(0, 2);
        row.slice(1).forEach((cell, c) => {
          const expected = [...cell.matchAll(/(\S+) ([✓✗])/g)].map((m) => `${m[1]} ${m[2]}`);
          const actual = runs
            .filter((r) => {
              const at = wallCell(r);
              return at.row === rowId && at.column === wallColumns[c]!.id;
            })
            .map((r) => `${r.id} ${r.pass ? '✓' : '✗'}`);
          expect(actual, `${rowId} × ${columns[c]}`).toEqual(expected);
          placed.push(...actual);
        });
      });
    expect(placed).toHaveLength(39);
    expect(table.filter((row) => /^[SX]\d/.test(row[0]!)).map((r) => r[0]!.slice(0, 2))).toEqual(
      wallRows,
    );
  });

  it('matches the column totals of the table', () => {
    const totals = table.find((row) => row[0] === 'Column total')!.slice(1);
    expect(wallColumns.map((c) => columnTotal(c.id))).toEqual(totals);
  });
});

describe('snippets are verbatim (talk spec appendix B and data-source/)', () => {
  const appendixB = spec.slice(spec.indexOf('## Appendix B'));
  /** "…" marks a cut, so each part on its own must be verbatim. */
  const parts = (text: string) =>
    text
      .split('…')
      .map((p) => p.trim())
      .filter(Boolean);

  it.each(versionSnippets.flatMap((s) => s.quotes.map((q) => [s.runId, q] as const)))(
    '%s: %s',
    (_runId, quote) => {
      parts(quote).forEach((part) => expect(appendixB).toContain(part));
    },
  );

  it('uses the R1 and R2 headings and the R2 test note from appendix B', () => {
    expect(appendixB).toContain('Your supervisor decides');
    expect(appendixB).toContain('What I bring');
    parts(R2_TEST_NOTE).forEach((part) => expect(appendixB).toContain(part));
  });

  it('shows the R2 test note as a verbatim excerpt with ellipses (revision 2, stage 2)', () => {
    // The whole sentence of Aaron's test note (03 Tests/Wave 1/R2-S2.md in the vault).
    const original = 'Not just clarify nothing in more words doesent really help i think.';
    expect(R2_TEST_NOTE).toBe('…Not just clarify nothing in more words…');
    expect(original).toContain(R2_TEST_NOTE.replace(/…/g, ''));
  });

  it('marks the promises per version as in appendix B', () => {
    const marks = versionSnippets.map((s) =>
      [s.promises.rules, s.promises.decisions, s.promises.notes].map((k) => (k ? '✓' : '✗')),
    );
    expect(marks[0]).toEqual(['✗', '✗', '✓']);
    marks.slice(1).forEach((m) => expect(m).toEqual(['✓', '✓', '✓']));
  });

  it('shows the X2 and blind-spot snippets exactly as in appendix B', () => {
    expect(appendixB).toContain(X2_SNIPPET);
    // Haiku: R3.1-S4b replaces appendix B's R3.1-S5 (revision 2, stage 3), checked below.
    expect(appendixB).toContain(BLIND_SPOT.gemini.text);
  });

  it('takes both blind-spot answers from the same S4 notes (revision 2, stage 3)', () => {
    expect(source('R3.1-S4b')).toContain(`3. ${BLIND_SPOT.haiku.text}`);
    expect(source('R3.1-S4b')).not.toContain(`${BLIND_SPOT.haiku.text} ${BLIND_SPOT.mark}`);
    expect(BLIND_SPOT.gemini.text.endsWith(` ${BLIND_SPOT.mark}`)).toBe(true);
    // Both runs are on the S4 row of the wall.
    [BLIND_SPOT.haiku.runId, BLIND_SPOT.gemini.runId].forEach((id) =>
      expect(wallCell(runs.find((r) => r.id === id)!).row).toBe('S4'),
    );
  });

  it('quotes the two clashing S4 lines verbatim on the context card', () => {
    const s4 = getScenario('S4')!;
    const before = s4.context?.afterMeetingNotes ?? '';
    const decision = BLIND_SPOT_CONTEXT.decision.lines.join(' ');
    const doubt = BLIND_SPOT_CONTEXT.doubt.lines.join(' ');
    expect(before.split('\n')).toContain(decision);
    expect(s4.notes.split('\n')).toContain(doubt);
    [BLIND_SPOT_CONTEXT.decision, BLIND_SPOT_CONTEXT.doubt].forEach((e) =>
      expect(e.lines.some((l) => l.includes(e.mark))).toBe(true),
    );
  });

  it('highlights three topics that are verbatim in data-source/baseline/B-S2.md', () => {
    expect(B_S2_INVENTED_TOPICS).toHaveLength(3);
    const raw = source('B-S2')!;
    const baseline = getScenario(THREAD_SCENARIO_ID)?.baselineText ?? '';
    B_S2_INVENTED_TOPICS.forEach((topic) => {
      expect(raw).toContain(`- _${topic}_`);
      expect(baseline).toContain(`- _${topic}_`);
    });
  });

  it('shows the real R3.1-S2 sheet as the thread of the talk', () => {
    const sheet = getSheet(getScenario(THREAD_SCENARIO_ID)?.sheetId);
    expect(sheet?.runId).toBe('R3.1-S2');
    expect(versionSnippets.at(-1)?.runId).toBe('R3.1-S2');
    expect(source('R3.1-S2')).toBeDefined();
  });
});

const promptSources = import.meta.glob<string>('../../docs/prompts/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});
const promptFile = (name: string) =>
  Object.entries(promptSources).find(([path]) => path.endsWith(`/${name}`))?.[1];

describe('prompt sheet (talk spec revision 2, stage 1)', () => {
  it('shows all five prompts verbatim from docs/prompts/', () => {
    versionOrder.forEach((v) => {
      const raw = promptFile(promptFileNames[v])!;
      expect(raw, v).toBeDefined();
      expect(raw.replace(/\r/g, '')).toContain(`\`\`\`text\n${prompts[v]}\n\`\`\``);
      // Wrapping only adds line breaks: the words stay verbatim.
      const shown = promptLines(prompts[v])
        .map((l) => l.text)
        .join(' ');
      expect(normalise(shown)).toBe(normalise(prompts[v]));
    });
  });

  it('shows the baseline prompt the spec quotes', () => {
    expect(
      quotedVerbatim(
        prompts.baseline,
        'I have a 30-minute meeting with my thesis supervisor. Make a meeting plan from these notes: [notes]',
      ),
    ).toBe(true);
  });

  it.each(Object.entries(promptZooms))('zooms onto a verbatim passage: %s', (_, zoom) => {
    const text = prompts[zoom.version];
    expect(quotedVerbatim(text, zoom.quote)).toBe(true);
    // Every quoted part lies inside the framed blocks.
    const lines = promptLines(text);
    let after = 0;
    const framed = zoom.blocks
      .map((ref) => {
        const [a, b] = findBlock(lines, ref, after);
        after = b + 1;
        return lines
          .slice(a, b + 1)
          .map((l) => l.text)
          .join(' ');
      })
      .join(' … ');
    zoom.quote
      .split('…')
      .map(normalise)
      .filter(Boolean)
      .forEach((part) => expect(normalise(framed)).toContain(part));
  });

  it('marks the lines that are new compared with the previous version', () => {
    const r31 = promptLines(prompts['R3.1'], prompts.R3);
    const fresh = r31.filter((l) => l.isNew).map((l) => l.text);
    expect(fresh).toContain(
      '7. Only if the notes contain real names of people, grades, ID numbers or',
    );
    expect(fresh).not.toContain('ROLE');
    // R3.1 changes little; R1 is all new against the baseline.
    expect(fresh.length).toBeLessThan(r31.length / 3);
    const r1 = promptLines(prompts.R1, prompts.baseline);
    expect(r1.filter((l) => l.text.trim() && !l.isNew)).toEqual([]);
    expect(previousVersion('baseline')).toBeUndefined();
    expect(promptLines(prompts.baseline).some((l) => l.isNew)).toBe(false);
  });
});
