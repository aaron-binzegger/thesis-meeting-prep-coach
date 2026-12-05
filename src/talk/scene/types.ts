import type { Rect } from '../stage.ts';
import type { Beat } from '../talk-content.ts';

export interface SceneProps {
  beat: Beat;
  /** Index of `beat` in the talk. */
  index: number;
  /** The beat shown before this one (undefined on first render). */
  from: Beat | undefined;
  /** Where Luca's notes field sits on the stage (measured when the demo starts). */
  noteField: Rect | null;
}
