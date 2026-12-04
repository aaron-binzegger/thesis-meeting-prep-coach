import { BookMarked, Hand, NotebookPen, type LucideIcon } from 'lucide-react';
import { labels } from '../talk-content.ts';
import type { PromiseChecks } from '../talk-data.ts';

/** The three promises, in order, with their icons and short labels. */
export const PROMISES: { ref: keyof PromiseChecks; Icon: LucideIcon; label: string }[] = [
  { ref: 'rules', Icon: BookMarked, label: labels.promiseRules },
  { ref: 'decisions', Icon: Hand, label: labels.promiseDecisions },
  { ref: 'notes', Icon: NotebookPen, label: labels.promiseNotes },
];
