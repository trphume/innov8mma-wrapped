import type { Choices, Drawing } from '../drawings/drawing';
import { UnfinishedFighter } from '../drawings/UnfinishedFighter';

/**
 * Every drawing that the gallery shows. A new one also gets a line in e2e/drawings.spec.ts and an
 * approved picture.
 */
export const DRAWINGS: { name: string; Drawing: Drawing; choices: Choices; moment: number }[] = [
  { name: 'unfinished-fighter', Drawing: UnfinishedFighter, choices: {}, moment: 0 },
  // Halfway through its first blink.
  { name: 'unfinished-fighter-blinking', Drawing: UnfinishedFighter, choices: {}, moment: 8.28 },
];
