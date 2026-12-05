import { createContext, useContext } from 'react';
import type { Motion } from '../morph.ts';

/** Whether objects carry their morph names (not with reduced motion: plain cross-fades). */
export const MotionContext = createContext<Motion>('full');

export function useMotionMode(): Motion {
  return useContext(MotionContext);
}
