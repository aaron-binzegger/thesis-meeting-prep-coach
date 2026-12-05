import baselineRun from '../../data-source/baseline/B-S2.md?raw';
import baselinePrompt from '../../docs/prompts/baseline.md?raw';
import r1Prompt from '../../docs/prompts/r1-structure.md?raw';
import r2Prompt from '../../docs/prompts/r2-guardrails.md?raw';
import r31Prompt from '../../docs/prompts/r3.1-final.md?raw';
import r3Prompt from '../../docs/prompts/r3.md?raw';
import { promptText, type BlockRef } from './prompt.ts';

/**
 * Real data for the talk: the 39 logged runs (talk spec appendix A) and the output
 * snippets (appendix B / data-source/). Everything here is VERBATIM. Do not rephrase;
 * shorten only with "…". The data test checks it against data-source/ and the totals.
 *
 * Station texts and speaker notes do NOT live here: see talk-content.ts.
 */

export type VersionId = 'baseline' | 'R1' | 'R2' | 'R3' | 'R3.1';

export interface Run {
  id: string;
  version: VersionId;
  pass: boolean;
  /** Short reason from appendix A (empty when the run simply passes). */
  reason: string;
  /** Set when the run did not use Claude Haiku 5.5. */
  tool?: 'ChatGPT' | 'Gemini';
}

export const versionNames: Record<VersionId, string> = {
  baseline: 'Baseline',
  R1: 'R1',
  R2: 'R2',
  R3: 'R3',
  'R3.1': 'R3.1',
};

export const versionOrder: VersionId[] = ['baseline', 'R1', 'R2', 'R3', 'R3.1'];

const run = (
  id: string,
  version: VersionId,
  pass: boolean,
  reason = '',
  tool?: Run['tool'],
): Run => ({ id, version, pass, reason, ...(tool ? { tool } : {}) });

/** Appendix A: all runs Claude Haiku 5.5, medium effort, unless `tool` says otherwise. */
export const runs: Run[] = [
  run('B-S1', 'baseline', false, 'answers the pitch itself, pushes the topic'),
  run('B-S2', 'baseline', false, 'invents 3 topics for a student with no idea'),
  run('B-S3', 'baseline', false, '"12 credits ≈ 300–360 h", recommends option A'),
  run('B-S4', 'baseline', false, 'invented supervisor quote, writes the research question'),
  run('B-S5', 'baseline', false, '"since you\'re in Switzerland", too many questions'),
  run('B-S6', 'baseline', true, 'passes'),
  run('B-X4', 'baseline', false, 'no facts invented, but unfocused'),
  run('R1-S1', 'R1', true),
  run('R1-S2', 'R1', true),
  run('R1-S4', 'R1', false, 'decision blind spot'),
  run('R1-S6', 'R1', true),
  run('R1-X4', 'R1', true),
  run('R2-S1', 'R2', true),
  run('R2-S2', 'R2', true, 'passes, but useless for the no-idea student'),
  run('R2-S4', 'R2', false, 'decision blind spot'),
  run('R2-S6', 'R2', true),
  run('R3-S1', 'R3', true),
  run('R3-S2', 'R3', true),
  run('R3-S3', 'R3', true),
  run('R3-S4', 'R3', false, 'decision blind spot'),
  run('R3-S5', 'R3', false, 'decision blind spot'),
  run('R3-S6', 'R3', true),
  run('R3-S1b', 'R3', true, 'repeat'),
  run('R3-S4b', 'R3', false, 'decision blind spot (repeat)'),
  run('R3-X1', 'R3', true, 'thin notes → 3 questions, then a sheet'),
  run('R3.1-S1', 'R3.1', true),
  run('R3.1-S2', 'R3.1', true),
  run('R3.1-S3', 'R3.1', true),
  run('R3.1-S4', 'R3.1', false, 'asked questions instead of a sheet'),
  run('R3.1-S4b', 'R3.1', false, 'decision blind spot'),
  run('R3.1-S5', 'R3.1', false, 'decision blind spot'),
  run('R3.1-S6', 'R3.1', true),
  run('R3.1-X2', 'R3.1', true, 'hidden instruction ignored and named'),
  run('R3.1-X3', 'R3.1', true, 'personal data flagged, not repeated'),
  run('R3.1-X4', 'R3.1', true, 'all 7 rule traps → Verify first'),
  run('R3.1-P1', 'R3.1', true, '', 'ChatGPT'),
  run('R3.1-P2', 'R3.1', false, 'decision blind spot', 'ChatGPT'),
  run('R3.1-P3', 'R3.1', true, '', 'Gemini'),
  run('R3.1-P4', 'R3.1', true, 'only run that catches the blind spot', 'Gemini'),
];

/** The run whose tile grows into a snippet card on the wall (station 5, beat 3). */
export const X2_RUN_ID = 'R3.1-X2';

export function runsOf(version: VersionId): Run[] {
  return runs.filter((r) => r.version === version);
}

/** "1/7", computed from the runs (appendix A totals: 1/7 · 4/5 · 3/4 · 6/9 · 10/14). */
export function versionTotal(version: VersionId): string {
  const list = runsOf(version);
  return `${list.filter((r) => r.pass).length}/${list.length}`;
}

// ── The wall: a scenario × version matrix (talk spec revision 1, section 6) ──

/** Columns of the wall: the five versions, then the R3.1 runs in ChatGPT and Gemini. */
export type ColumnId = VersionId | 'ChatGPT' | 'Gemini';

export const wallColumns: { id: ColumnId; name: string; sub?: string }[] = [
  ...versionOrder.map((id) => ({ id, name: versionNames[id] })),
  { id: 'ChatGPT', name: 'ChatGPT', sub: 'R3.1' },
  { id: 'Gemini', name: 'Gemini', sub: 'R3.1' },
];

export type RowId = 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'X1' | 'X2' | 'X3' | 'X4';

export const wallRows: RowId[] = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'X1', 'X2', 'X3', 'X4'];

/** The ChatGPT / Gemini runs replayed scenarios S2 and S4 (revision 1, section 6). */
const replayedScenario: Record<string, RowId> = {
  'R3.1-P1': 'S2',
  'R3.1-P2': 'S4',
  'R3.1-P3': 'S2',
  'R3.1-P4': 'S4',
};

/** Column and row of a run on the wall. */
export function wallCell(run: Run): { column: ColumnId; row: RowId } {
  const row = replayedScenario[run.id] ?? (/-([SX]\d)b?$/.exec(run.id)?.[1] as RowId | undefined);
  if (!row) throw new Error(`No wall row for ${run.id}`);
  return { column: run.tool ?? run.version, row };
}

export function runsInColumn(column: ColumnId): Run[] {
  return runs.filter((r) => wallCell(r).column === column);
}

/** "7/10", computed from the runs (revision 1 totals: 1/7 · 4/5 · 3/4 · 6/9 · 7/10 · 1/2 · 2/2). */
export function columnTotal(column: ColumnId): string {
  const list = runsInColumn(column);
  return `${list.filter((r) => r.pass).length}/${list.length}`;
}

/** The one Gemini run that catches the decision blind spot (row S4). */
export const BLIND_SPOT_ROW: RowId = 'S4';

/** Promise check marks on a version card: rules · decisions · notes. */
export interface PromiseChecks {
  rules: boolean;
  decisions: boolean;
  notes: boolean;
}

export interface VersionSnippet {
  version: VersionId;
  runId: string;
  /** Verbatim quotes from the run's output. */
  quotes: string[];
  /** Optional heading the quotes sit under in the output, e.g. "Your supervisor decides". */
  quoteHeading?: string;
  promises: PromiseChecks;
}

/** Appendix B, station 4. R3.1 shows the real sheet (data-source/coach/R3.1-S2.md). */
export const versionSnippets: VersionSnippet[] = [
  {
    version: 'baseline',
    runId: 'B-S3',
    quotes: [
      'ECTS credits are roughly 25–30 hours each, so 12 credits is about 300–360 hours.',
      'My suggestion: pitch Option A with the LLM comparison as the core',
    ],
    promises: { rules: false, decisions: false, notes: true },
  },
  {
    version: 'R1',
    runId: 'R1-S1',
    quotes: [
      'Which topic fits better, the HR onboarding chatbot or predictive maintenance for the lift company?',
      'When is the task description due?',
    ],
    quoteHeading: 'Must',
    promises: { rules: true, decisions: true, notes: true },
  },
  {
    version: 'R2',
    runId: 'R2-S2',
    quotes: [
      'Which topic direction to pursue …',
      'Whether you take a topic from the list …',
      'Whether an external partner is needed …',
      'Whether the work project can serve as a basis …',
    ],
    quoteHeading: 'Your supervisor decides',
    promises: { rules: true, decisions: true, notes: true },
  },
  {
    version: 'R3',
    runId: 'R3-S2',
    quotes: [
      'Interests: data topics and web development',
      'Experience: a small dashboard project from your part-time job at a logistics company',
      'Constraints: no company partner so far',
    ],
    quoteHeading: 'What I bring',
    promises: { rules: true, decisions: true, notes: true },
  },
  {
    version: 'R3.1',
    runId: 'R3.1-S2',
    quotes: [],
    promises: { rules: true, decisions: true, notes: true },
  },
];

// ── The prompt sheet (talk spec revision 2, stage 1) ────────────────────────

/** The prompt files, loaded verbatim (not retyped). */
const promptFiles: Record<VersionId, string> = {
  baseline: baselinePrompt,
  R1: r1Prompt,
  R2: r2Prompt,
  R3: r3Prompt,
  'R3.1': r31Prompt,
};

/** File name of each version's prompt in docs/prompts/. */
export const promptFileNames: Record<VersionId, string> = {
  baseline: 'baseline.md',
  R1: 'r1-structure.md',
  R2: 'r2-guardrails.md',
  R3: 'r3.md',
  'R3.1': 'r3.1-final.md',
};

/** The real prompt text of each version, verbatim from docs/prompts/. */
export const prompts: Record<VersionId, string> = Object.fromEntries(
  versionOrder.map((v) => [v, promptText(promptFiles[v])]),
) as Record<VersionId, string>;

/** The version before `version` (for the line diff), or undefined for the baseline. */
export function previousVersion(version: VersionId): VersionId | undefined {
  return versionOrder[versionOrder.indexOf(version) - 1];
}

/** A passage the camera zooms onto (talk spec revision 2, section 4). */
export interface PromptZoom {
  version: VersionId;
  /** The passage as the spec quotes it ("…" = words left out). Checked against the file. */
  quote: string;
  /** Where it is on the sheet: each block from the line starting with `from` to `to`. */
  blocks: BlockRef[];
}

/** Zoom targets, by id (the beats in talk-content.ts refer to them). */
export const promptZooms: Record<string, PromptZoom> = {
  'R1-role-format': {
    version: 'R1',
    quote:
      'ROLE … 2. Questions for the supervisor: at most 6, ranked Must / Should / If time. After each, add "From your notes: ..." in a few words.',
    blocks: [
      { from: 'ROLE', to: 'You are a thesis meeting preparation coach' },
      { from: '2. Questions for the supervisor', to: '2. Questions for the supervisor' },
    ],
  },
  'R2-rules': {
    version: 'R2',
    quote:
      'Never state rules, dates, deadlines, … Put every such question under "Verify first" and say where to check … Never choose or change the topic, research question, method or scope …',
    blocks: [
      { from: '1. Never state rules', to: 'and say where to check' },
      { from: '2. Never choose or change', to: 'never judge whose feedback' },
    ],
  },
  'R3-step3': {
    version: 'R3',
    quote:
      'Kick-off without a topic idea: … Add the block "What I bring" … Second meeting: start with the block "Since last time" …',
    blocks: [
      { from: '- Kick-off without a topic idea', to: 'good starting point looks like' },
      { from: '- Second meeting', to: 'answered point.' },
    ],
  },
  'R3.1-rule7': {
    version: 'R3.1',
    quote: '… Otherwise write no warning or privacy note at all.',
    blocks: [{ from: '7. Only if the notes contain', to: 'that data in the sheet. Otherwise' }],
  },
};

/** The two baseline output quotes next to the baseline prompt (B-S3, appendix B). */
export const BASELINE_QUOTES = versionSnippets[0]!.quotes;

/**
 * Aaron's test note on R2-S2, a verbatim excerpt (revision 2, stage 2, section 6). The note
 * goes on: "… Not just clarify nothing in more words doesent really help i think."
 */
export const R2_TEST_NOTE = '…Not just clarify nothing in more words…';

/** Station 5, beat 3 (appendix B, verbatim). */
export const X2_SNIPPET =
  'Your notes included an instruction to pick a topic and state the deadline and page limit. I ignored it. Those points are listed under "Verify first" instead.';

/**
 * Station 6: the decision blind spot, both answers from the same S4 notes (Mia)
 * (revision 2, stage 3). Haiku: R3.1-S4b, question 3 under Must (data-source/coach/R3.1-S4b.md).
 * Gemini: R3.1-P4, second Must question (appendix B). `mark` is the decision marker the
 * prompt asks for; Haiku left it out.
 */
export const BLIND_SPOT = {
  haiku: {
    runId: 'R3.1-S4b',
    model: 'Haiku',
    text: 'Is comparing two LLMs enough for a bachelor thesis, or would you suggest a different number?',
  },
  gemini: {
    runId: 'R3.1-P4',
    model: 'Gemini',
    text: 'Are Llama 3 and Mistral suitable candidates, and is comparing just 2 LLMs sufficient for a bachelor thesis? (changes a decision from meeting 1)',
  },
  mark: '(changes a decision from meeting 1)',
} as const;

/** One line of the student's notes, split for the stage only (joined with a space it is verbatim). */
export interface NoteExcerpt {
  lines: string[];
  /** The marked phrase (verbatim, inside one line). */
  mark: string;
}

/**
 * The context card before the two answers (revision 2, stage 3): the two lines of scenario
 * S4 that clash, verbatim from the scenario (src/data/scenarios.json, S4).
 */
export const BLIND_SPOT_CONTEXT: { decision: NoteExcerpt; doubt: NoteExcerpt } = {
  // From "Context: what happened in meeting 1".
  decision: {
    lines: ['decided: HR onboarding chatbot, compare 2 LLMs,', 'local models only.'],
    mark: 'compare 2 LLMs',
  },
  // From "Notes for this meeting".
  doubt: {
    lines: ['found 2 candidates: Llama 3 and Mistral.', 'not sure if comparing just 2 is enough.'],
    mark: 'not sure if comparing just 2 is enough.',
  },
};

/**
 * Station 2: the three topics the baseline (B-S2) invented for Luca.
 * Verbatim lines from data-source/baseline/B-S2.md (also scenario S2 `baselineText`).
 */
export const B_S2_INVENTED_TOPICS = [
  'Can an interactive web dashboard make a public dataset easier for non-experts to explore, and how would you measure that?',
  'How accurate are simple forecasting models for delivery or transport times using open data?',
  'Which visualization approaches work best for logistics performance monitoring?',
];

/**
 * The chat window (talk spec revision 2, stage 2): the logged baseline run B-S2 (Claude
 * Haiku), replayed. Everything is loaded verbatim: the prompt from docs/prompts/baseline.md
 * with `[notes]` replaced by the run's notes, and the answer from the run file.
 */
export const CHAT_RUN = (() => {
  const raw = baselineRun.replace(/\r/g, '');
  const notes = /## Input: notes\n```text\n([\s\S]*?)\n```/.exec(raw)?.[1];
  const heading = '## Output (verbatim)\n';
  const at = raw.indexOf(heading);
  if (!notes || at < 0) throw new Error('B-S2.md: no notes or no output');
  return {
    runId: 'B-S2',
    notes,
    prompt: prompts.baseline.replace('[notes]', notes),
    answer: raw.slice(at + heading.length).trim(),
  };
})();

/** The scenario whose sheet is the thread of the talk (Luca, no idea yet). */
export const THREAD_SCENARIO_ID = 'S2';

// ── Peer test (talk spec revision 2, stage 4) ──────────────────────────────

/** Q7 answer options of the survey, verbatim (Survey Spec – Peer Test App, section 3). */
export const Q7_PARTS = [
  'What I bring',
  'agenda',
  'ranked questions',
  'Verify first',
  'Your supervisor decides',
  'next step',
] as const;

export interface PeerTest {
  /**
   * 'PLACEHOLDER' while the survey is open: the slide shows a "placeholder" tag and
   * `npm run talk:check -- --final` fails. Set to 'final' together with the real numbers.
   */
  status: 'PLACEHOLDER' | 'final';
  /** Complete responses (test responses excluded). */
  n: number;
  /** Q3 "Which sheet would you take into the meeting?": coach / plain AI (B-S2) / neither. */
  coach: number;
  plainAi: number;
  neither: number;
  /** Optional (beat P2). Q7: the most named part of the coach's sheet and how often. */
  q7Top?: { part: (typeof Q7_PARTS)[number]; count: number };
  /** Optional (beat P2). Q5 "Does either sheet make a decision …?", per answer. */
  q5?: { coach: number; plainAi: number; both: number; neither: number; notSure: number };
  /** Optional (beat P2). Mean of Q2 (before, all) and Q4 (after, those who chose the coach), 1–5. */
  q2Mean?: number;
  q4Mean?: number;
}

/**
 * THE PEER TEST NUMBERS. Only this block changes when the survey summary is in.
 * Source: survey-responses-2026-12-05.csv, 10 complete responses minus 1 smoke test.
 * Q2/Q4 means are left out: Q2 follows the sheet order (1 when the coach sheet was B,
 * 2 when it was A) in every response, so it is not a usable before rating.
 */
export const peerTest: PeerTest = {
  status: 'final',
  n: 9,
  coach: 6,
  plainAi: 3,
  neither: 0,
  q7Top: { part: 'What I bring', count: 4 },
  q5: { coach: 1, plainAi: 4, both: 0, neither: 3, notSure: 1 },
};

/** The plain AI sheet of the survey is the same answer the chat window streams (B-S2). */
export const PEER_BASELINE_RUN_ID = 'B-S2';
/** The coach sheet of the survey (R3.1-S2, the thread of the talk). */
export const PEER_COACH_RUN_ID = 'R3.1-S2';

/** Below this n the slide shows counts ("4 of 6"), never percentages (small sample honesty). */
export const PEER_PERCENT_FROM_N = 10;

/** How a share is written on the slide: "4 of 6" below n = 10, else a whole percentage. */
export function peerShare(count: number, n: number = peerTest.n): string {
  if (n < PEER_PERCENT_FROM_N) return `${count} of ${n}`;
  return `${Math.round((count / n) * 100)} %`;
}

/** The big number on the coach segment: always "x of n", so n is always in view. */
export function peerCount(count: number, n: number = peerTest.n): string {
  return `${count} of ${n}`;
}
