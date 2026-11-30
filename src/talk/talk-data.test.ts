import { describe, expect, it } from 'vitest';
import { getScenario, getSheet } from '../data/index.ts';
import {
  B_S2_INVENTED_TOPICS,
  BLIND_SPOT,
  R2_TEST_NOTE,
  runs,
  THREAD_SCENARIO_ID,
  versionOrder,
  versionSnippets,
  versionTotal,
  X2_SNIPPET,
  type Run,
} from './talk-data.ts';

import spec from '../../docs/talk/Talk Spec - Presentation Mode.md?raw';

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
    expect(appendixB).toContain(R2_TEST_NOTE);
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
    expect(appendixB).toContain(BLIND_SPOT.haiku.text);
    expect(appendixB).toContain(BLIND_SPOT.gemini.text);
  });

  it('takes the Haiku blind-spot line from data-source/coach/R3.1-S5.md', () => {
    expect(source('R3.1-S5')).toContain(BLIND_SPOT.haiku.text);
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
