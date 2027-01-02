import type { ReactElement } from 'react';
import type { Outcome } from '../rules/rules';

/** What the member picked. Nothing is filled in until they pick it. */
export type Choices = {
  kit?: 'gi' | 'no-gi';
  belt?: { colour: 'white' | 'blue' | 'purple' | 'brown' | 'black'; stripes: number };
};

/** Everything that a drawing may depend on, so the same scene always looks exactly the same. */
export type Scene = {
  /** Missing until the member has imported their file. */
  result?: Extract<Outcome, { kind: 'accepted' }>;
  choices: Choices;
  /** Seconds since the drawing appeared. */
  moment: number;
};

export type Drawing = (scene: Scene) => ReactElement;
