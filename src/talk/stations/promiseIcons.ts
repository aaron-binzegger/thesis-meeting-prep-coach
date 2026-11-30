import { BookMarked, Hand, NotebookPen, type LucideIcon } from 'lucide-react';
import type { PromiseChecks } from '../talk-data.ts';

/** The three promises, in order, with their icons (used on several stations). */
export const PROMISES: { ref: keyof PromiseChecks; Icon: LucideIcon }[] = [
  { ref: 'rules', Icon: BookMarked },
  { ref: 'decisions', Icon: Hand },
  { ref: 'notes', Icon: NotebookPen },
];
