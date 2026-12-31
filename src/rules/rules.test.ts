import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import timetable from '../../data/timetable-2026.json';
import { applyRules } from './rules';

test('a file without the needed columns is refused as a wrong file', () => {
  const csv = 'date,amount,shop\n2026-03-02,120,Coffee stand\n';

  expect(applyRules(csv, timetable, '2026-12-25')).toEqual({
    kind: 'refused',
    reason: 'wrong-file',
  });
});

test('an empty file is refused as a wrong file', () => {
  expect(applyRules('', timetable, '2026-12-25')).toEqual({
    kind: 'refused',
    reason: 'wrong-file',
  });
});

test("an invented member's file is not refused", () => {
  const csv = readFileSync('data/personas/gi-after-work/gi-after-work.csv', 'utf8');

  expect(applyRules(csv, timetable, '2026-12-25').kind).toBe('accepted');
});
