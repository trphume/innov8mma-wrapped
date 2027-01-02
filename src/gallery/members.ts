import timetable from '../../data/timetable-2026.json';
import { applyRules } from '../rules/rules';

const files = import.meta.glob<string>('../../data/personas/*/*.csv', {
  eager: true,
  query: '?raw',
  import: 'default',
});

/** Every invented member, by the name of their folder, with the result of their file. */
export const MEMBERS = Object.entries(files).map(([path, csv]) => {
  const name = path.split('/').at(-2) ?? path;
  // Always the same day, so that a drawing does not change overnight.
  const result = applyRules(csv, timetable, '2026-12-25');
  if (result.kind === 'refused') throw new Error(`The file of ${name} is refused`);
  return { name, result };
});
