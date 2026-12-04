/**
 * The chat answer (B-S2 output) as blocks for the chat window: the little markdown a chat
 * app renders (# heading, **bold**, _italic_, "- " bullets, hard line breaks). Every word
 * gets a number, so the answer can stream in word by word. Pure helpers, no React.
 */
import { B_S2_INVENTED_TOPICS } from '../talk-data.ts';

/** A piece of one line, set in one style. `tokens` alternate words and the spaces between. */
export interface Run {
  tokens: { text: string; word: number | null }[];
  bold?: boolean;
  em?: boolean;
}

export type Line = Run[];

export interface Item {
  line: Line;
  /** Number of the first word (the bullet appears with it). */
  first: number;
  /** 0–2 for the three invented topics (they become the promise cards), else -1. */
  topic: number;
}

export type Block =
  | { kind: 'h1' | 'p'; lines: Line[]; first: number; section?: number }
  | { kind: 'ul'; items: Item[]; first: number };

export interface Answer {
  blocks: Block[];
  words: number;
}

const INLINE = /(\*\*[^*]+\*\*|_[^_]+_)/g;

export function parseAnswer(markdown: string): Answer {
  let words = 0;

  const tokens = (text: string) =>
    text
      .split(/(\s+)/)
      .filter(Boolean)
      .map((t) => ({ text: t, word: /^\s+$/.test(t) ? null : words++ }));

  const line = (text: string): Line =>
    text
      .split(INLINE)
      .filter(Boolean)
      .map((part) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
          return { tokens: tokens(part.slice(2, -2)), bold: true };
        if (part.startsWith('_') && part.endsWith('_') && part.length > 2)
          return { tokens: tokens(part.slice(1, -1)), em: true };
        return { tokens: tokens(part) };
      });

  const blocks: Block[] = [];
  let para: { lines: Line[]; first: number; section?: number } | null = null;
  let list: Extract<Block, { kind: 'ul' }> | null = null;

  for (const rawLine of markdown.replace(/\r/g, '').split('\n')) {
    const text = rawLine.trim();
    if (!text) {
      para = null;
      list = null;
      continue;
    }
    if (text.startsWith('# ')) {
      para = null;
      list = null;
      const first = words;
      blocks.push({ kind: 'h1', lines: [line(text.slice(2))], first });
      continue;
    }
    if (text.startsWith('- ')) {
      para = null;
      const first = words;
      const body = text.slice(2);
      const topic = B_S2_INVENTED_TOPICS.indexOf(body.replace(/^_/, '').replace(/_$/, ''));
      const item: Item = { line: line(body), first, topic };
      if (!list) {
        list = { kind: 'ul', items: [], first };
        blocks.push(list);
      }
      list.items.push(item);
      continue;
    }
    list = null;
    if (!para) {
      const first = words;
      const section = /^\*\*(\d+)\./.exec(text)?.[1];
      para = { lines: [], first, ...(section ? { section: Number(section) } : {}) };
      blocks.push({ kind: 'p', ...para, lines: para.lines });
    }
    para.lines.push(line(text));
  }
  return { blocks, words };
}

/** The answer as plain text, the way a chat app shows it (markdown marks removed). */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trim().replace(/^(# |- )/, ''))
    .join(' ')
    .replace(INLINE, (m) => (m.startsWith('**') ? m.slice(2, -2) : m.slice(1, -1)));
}
