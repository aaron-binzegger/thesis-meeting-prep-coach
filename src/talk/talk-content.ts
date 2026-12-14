/**
 * TALK CONTENT – the one place for everything the talk shows on screen.
 *
 * The on-screen texts below are the ones used in the final presentation.
 *
 * - Change the order of beats by moving entries in `beats`. Stations find their beats by
 *   `station` + `ref`, so reordering inside a station also works.
 * - `caption` is the text that appears on screen with that beat: keep it at 6 words or fewer
 *   (the content test checks this).
 * - Real data (snippets, run results, numbers) is NOT here: it lives verbatim in talk-data.ts.
 */

export type Speaker = 'Aaron' | 'Darvin' | 'Aaron & Darvin';

export type StationId =
  'title' | 'demo' | 'chat' | 'promises' | 'versions' | 'wall' | 'limitations' | 'ending';

export type SectionId =
  'scene' | 'demo' | 'transition' | 'design' | 'evaluation' | 'limitations' | 'ending';

export interface Section {
  id: SectionId;
  /** Presenter view only. */
  title: string;
  /** Target length of the section in the 7:00 talk (presenter timer). */
  targetSeconds: number;
  who: string;
}

export interface Beat {
  /** Stable id, used in URLs and tests. */
  id: string;
  station: StationId;
  /** Which part of the station this beat shows (see each station component). */
  ref: string;
  section: SectionId;
  /** Presenter view only: short name of the beat. */
  title: string;
  speaker: Speaker;
  /** On-screen text that appears with this beat (6 words or fewer). */
  caption?: string;
  /** Prompt sheet: id of the passage the camera zooms onto (talk-data.ts `promptZooms`). */
  zoom?: string;
  /**
   * Prompt sheet: a full view that `promptDesign.mergeFullViews` merges into the zoom
   * after it (revision 2, section 4, "Timing").
   */
  mergeable?: boolean;
}

/**
 * Prompt design part (talk spec revision 2, stage 1). Decide after the rehearsal:
 * - false: 11 clicks. R1, R3 and R3.1 each get a click for the full prompt, then one for the zoom.
 * - true: 8 clicks. Those three full views are merged into the zoom after them: the full
 *   prompt is held briefly, then the camera zooms in by itself.
 */
export const promptDesign = {
  mergeFullViews: false,
  /** With merged beats: how long the full prompt stays before the automatic zoom (ms). */
  holdMs: 900,
};

/**
 * Chat window (talk spec revision 2, stage 2): the logged baseline run B-S2 is replayed
 * offline, word by word. `streamMs`: how long the answer takes to stream in (spec: 6–8 s).
 */
export const chatReplay = {
  streamMs: 7000,
};

/**
 * Peer test (talk spec revision 2, stage 4). Beat P1 shows the bar (Q3). Beat P2 adds
 * exactly one supporting result below it, chosen after the data is in:
 * - 'off' (default): no P2 beat.
 * - 'q7': the most useful part of the coach's sheet (Q7).
 * - 'q5': which sheet decided for the student (Q5).
 * - 'q2q4': how prepared they felt, before (Q2) → after (Q4).
 * The numbers themselves live in `peerTest` in talk-data.ts.
 */
export const peerTestDesign: { detail: 'off' | 'q7' | 'q5' | 'q2q4' } = {
  detail: 'off',
};

/** Total talk length for the presenter countdown. */
export const TALK_SECONDS = 7 * 60;

/** Sections of the talk with their target length. */
export const sections: Section[] = [
  { id: 'scene', title: 'Scene', targetSeconds: 40, who: 'both' },
  { id: 'demo', title: 'Demo', targetSeconds: 65, who: 'Darvin' },
  { id: 'transition', title: 'Transition + promises', targetSeconds: 65, who: 'both' },
  { id: 'design', title: 'Prompt design', targetSeconds: 85, who: 'Aaron' },
  { id: 'evaluation', title: 'Evaluation', targetSeconds: 75, who: 'Aaron 0:35 · Darvin 0:40' },
  { id: 'limitations', title: 'Limitations', targetSeconds: 55, who: 'Darvin' },
  { id: 'ending', title: 'Ending', targetSeconds: 35, who: 'both' },
];

/** Fixed labels on screen (not tied to one beat). */
export const labels = {
  projectName: 'Thesis Meeting Prep Coach',
  presenters: 'Aaron & Darvin',
  // Header of the chat window: the model of run B-S2
  chatModel: 'Claude Haiku',
  // Empty input field after sending
  chatReply: 'Reply…',
  // Screen readers only
  chatSend: 'Send',
  promiseRules: 'Rules',
  promiseDecisions: 'Decisions',
  promiseNotes: 'Notes',
  kept: 'kept',
  broken: 'broken',
  // Revision 1 asks for this wording
  factSheet: 'HSLU fact sheet',
  testNote: 'Test note',
  // Screen readers only
  promptOf: 'Prompt',
  // Screen readers only
  newLine: 'New:',
  // Screen readers only
  output: 'Output',
  pass: 'Pass',
  fail: 'Fail',
  // Peer test bar, Q3 answer "coach sheet"
  peerCoach: 'Coach sheet',
  // Peer test bar, Q3 answer "plain AI sheet"
  peerPlainAi: 'Plain AI sheet',
  // Peer test bar, Q3 answer "neither"
  peerNeither: 'Neither',
  // Peer test detail line, Q7
  peerQ7: 'Most useful part',
  // Peer test detail line, Q5
  peerQ5: 'Decided for the student',
  // Peer test detail line, Q2 → Q4
  peerQ2Q4: 'Felt prepared, before → after',
  // Limitation 2 card: "n = 9 classmates"
  peerSampleUnit: 'classmates',
  missed: 'missed',
  caught: 'caught',
  notTested: 'not tested',
  liveDemo: 'Live demo',
  repo: 'Repo',
};

/** Targets of the two QR codes on the last beat. */
export const links = {
  liveDemo: 'https://aaron-binzegger.github.io/thesis-meeting-prep-coach/',
  repo: 'https://github.com/aaron-binzegger/thesis-meeting-prep-coach',
};

/**
 * Row labels of the wall (scenario × version matrix, revision 1 section 6).
 * `id` must stay as it is (it places the runs); `text` is the short label on screen.
 */
export const wallRowLabels: { id: string; text: string }[] = [
  { id: 'S1', text: 'Kick-off · two ideas' },
  { id: 'S2', text: 'Kick-off · no idea' },
  { id: 'S3', text: 'Kick-off · structured' },
  { id: 'S4', text: 'Meeting 2' },
  { id: 'S5', text: 'Meeting 2 · structured' },
  { id: 'S6', text: 'Meeting 2 · DE/EN' },
  { id: 'X1', text: 'Thin notes' },
  { id: 'X2', text: 'Hidden instruction' },
  { id: 'X3', text: 'Personal data' },
  { id: 'X4', text: 'Fact traps' },
];

const allBeats: Beat[] = [
  // ── 1 · Scene ────────────────────────────────────────────────────────────
  {
    id: 'title',
    station: 'title',
    ref: 'title',
    section: 'scene',
    title: 'Title: the crumpled note',
    speaker: 'Aaron & Darvin',
  },

  // ── 2 · Demo ─────────────────────────────────────────────────────────────
  {
    id: 'demo-luca',
    station: 'demo',
    ref: 'luca',
    section: 'demo',
    title: 'Live demo: Luca, kick-off',
    speaker: 'Darvin',
  },

  // ── 3 · Transition (revision 2, stage 2: the chat window) ────────────────
  {
    id: 'chat-input',
    station: 'chat',
    ref: 'input',
    section: 'transition',
    title: 'Chat: plain prompt + notes, ready to send',
    speaker: 'Aaron',
  },
  {
    id: 'chat-stream',
    station: 'chat',
    ref: 'stream',
    section: 'transition',
    title: 'Chat: send, the answer streams in',
    speaker: 'Darvin',
  },
  {
    id: 'chat-topics',
    station: 'chat',
    ref: 'topics',
    section: 'transition',
    title: 'Chat: the three invented topics',
    speaker: 'Darvin',
  },
  {
    id: 'promise-rules',
    station: 'promises',
    ref: 'rules',
    section: 'transition',
    title: 'Promise one',
    speaker: 'Aaron',
    caption: 'Never makes up rules',
  },
  {
    id: 'promise-decisions',
    station: 'promises',
    ref: 'decisions',
    section: 'transition',
    title: 'Promise two',
    speaker: 'Darvin',
    caption: 'Never decides for you',
  },
  {
    id: 'promise-notes',
    station: 'promises',
    ref: 'notes',
    section: 'transition',
    title: 'Promise three',
    speaker: 'Aaron',
    caption: 'Sticks to your notes',
  },

  // ── 4 · Prompt design (revision 2, stage 1: the real prompts) ─────────────
  {
    id: 'version-baseline',
    station: 'versions',
    ref: 'baseline',
    section: 'design',
    title: 'Baseline: the full prompt',
    speaker: 'Aaron',
    caption: 'Breaks two promises',
  },
  {
    id: 'version-r1',
    station: 'versions',
    ref: 'R1',
    section: 'design',
    title: 'R1: full prompt, new lines marked',
    speaker: 'Aaron',
    caption: 'Better questions, all mixed',
    mergeable: true,
  },
  {
    id: 'version-r1-zoom',
    station: 'versions',
    ref: 'R1-zoom',
    section: 'design',
    title: 'R1: zoom on ROLE + FORMAT',
    speaker: 'Aaron',
    zoom: 'R1-role-format',
  },
  {
    id: 'version-r2',
    station: 'versions',
    ref: 'R2',
    section: 'design',
    title: 'R2: full prompt + the fact sheet',
    speaker: 'Aaron',
    caption: 'Correct, but useless here',
  },
  {
    id: 'version-r2-drop',
    station: 'versions',
    ref: 'R2-drop',
    section: 'design',
    title: 'R2: the fact sheet goes',
    speaker: 'Aaron',
  },
  {
    id: 'version-r2-rules',
    station: 'versions',
    ref: 'R2-rules',
    section: 'design',
    title: 'R2: zoom on rules 1 and 2',
    speaker: 'Aaron',
    zoom: 'R2-rules',
  },
  {
    id: 'version-r2-note',
    station: 'versions',
    ref: 'R2-note',
    section: 'design',
    title: 'R2: zoom out + the test note',
    speaker: 'Aaron',
  },
  {
    id: 'version-r3',
    station: 'versions',
    ref: 'R3',
    section: 'design',
    title: 'R3: full prompt (STEP 1–3)',
    speaker: 'Aaron',
    caption: 'Now it actually helps',
    mergeable: true,
  },
  {
    id: 'version-r3-zoom',
    station: 'versions',
    ref: 'R3-zoom',
    section: 'design',
    title: 'R3: zoom on STEP 3',
    speaker: 'Aaron',
    zoom: 'R3-step3',
  },
  {
    id: 'version-r31',
    station: 'versions',
    ref: 'R3.1',
    section: 'design',
    title: 'R3.1: full prompt, few changes',
    speaker: 'Aaron',
    caption: 'The version you just saw',
    mergeable: true,
  },
  {
    id: 'version-r31-zoom',
    station: 'versions',
    ref: 'R3.1-zoom',
    section: 'design',
    title: 'R3.1: zoom on rule 7',
    speaker: 'Aaron',
    zoom: 'R3.1-rule7',
  },

  // ── 5 · Evaluation ───────────────────────────────────────────────────────
  {
    id: 'wall-turn',
    station: 'wall',
    ref: 'turn',
    section: 'evaluation',
    title: 'Wall: 39 runs',
    speaker: 'Aaron',
    caption: '39 logged runs',
  },
  {
    id: 'wall-flip',
    station: 'wall',
    ref: 'flip',
    section: 'evaluation',
    title: 'Wall: results flip',
    speaker: 'Aaron',
    caption: 'Scored against three promises',
  },
  {
    id: 'wall-x2',
    station: 'wall',
    ref: 'x2',
    section: 'evaluation',
    title: 'Wall: X2 hidden instruction',
    speaker: 'Darvin',
    caption: 'We tried to break it',
  },
  {
    id: 'wall-peer',
    station: 'wall',
    ref: 'peer',
    section: 'evaluation',
    title: 'Wall: peer test',
    speaker: 'Darvin',
    caption: 'Blind test with classmates',
  },
  {
    id: 'wall-peer-detail',
    station: 'wall',
    ref: 'peer-detail',
    section: 'evaluation',
    title: 'Wall: peer test, one supporting result',
    speaker: 'Darvin',
  },

  // ── 6 · Limitations ──────────────────────────────────────────────────────
  {
    id: 'limit-row',
    station: 'limitations',
    ref: 'row',
    section: 'limitations',
    title: 'Limitation 1: the red S4 row',
    speaker: 'Darvin',
    caption: 'A blind spot',
  },
  {
    id: 'limit-context',
    station: 'limitations',
    ref: 'context',
    section: 'limitations',
    title: 'Limitation 1: what the student wrote',
    speaker: 'Darvin',
  },
  {
    id: 'limit-blind-spot',
    station: 'limitations',
    ref: 'blind-spot',
    section: 'limitations',
    title: 'Limitation 1: Haiku vs Gemini',
    speaker: 'Darvin',
  },
  {
    id: 'limit-number',
    station: 'limitations',
    ref: 'number',
    section: 'limitations',
    title: 'Limitation 2: who we tested with',
    speaker: 'Darvin',
    caption: 'Not tested with thesis students',
  },
  {
    id: 'limit-scope',
    station: 'limitations',
    ref: 'scope',
    section: 'limitations',
    title: 'Limitation 3: scope',
    speaker: 'Darvin',
    caption: 'Check your own rules',
  },

  // ── 7 · Ending ───────────────────────────────────────────────────────────
  {
    id: 'ending-note',
    station: 'ending',
    ref: 'note',
    section: 'ending',
    title: 'Ending: back to the crumpled note',
    speaker: 'Aaron & Darvin',
  },
  {
    id: 'ending-unfold',
    station: 'ending',
    ref: 'unfold',
    section: 'ending',
    title: 'Ending: the note becomes the sheet',
    speaker: 'Aaron & Darvin',
  },
  {
    id: 'ending-close',
    station: 'ending',
    ref: 'close',
    section: 'ending',
    title: 'Ending: closing line + QR codes',
    speaker: 'Aaron',
    caption: 'Knowing what not to say',
  },
];

/**
 * The merge switch (`promptDesign.mergeFullViews`): drops the mergeable full views and
 * hands their caption on to the zoom after them.
 */
export function mergeFullViews(list: Beat[]): Beat[] {
  return list.flatMap((beat, i) => {
    if (beat.mergeable) return [];
    const before = list[i - 1];
    if (before?.mergeable && before.caption && !beat.caption) {
      return [{ ...beat, caption: before.caption }];
    }
    return [beat];
  });
}

/** The peer test switch (`peerTestDesign.detail`): without a detail, beat P2 is left out. */
export function withPeerDetail(list: Beat[], detail = peerTestDesign.detail): Beat[] {
  return detail === 'off' ? list.filter((b) => b.ref !== 'peer-detail') : list;
}

export const beats: Beat[] = withPeerDetail(
  promptDesign.mergeFullViews ? mergeFullViews(allBeats) : allBeats,
);

/** All beats, as if nothing were merged (tests). */
export const unmergedBeats: Beat[] = allBeats;

/** Limitations, the blind-spot context card (revision 2, stage 3). */
export const blindSpotLabels = {
  decision: 'Meeting 1',
  doubt: 'Notes for meeting 2',
  // Screen readers only
  context: "Mia's notes",
  // Screen readers only
  noMark: 'no decision marker',
};
