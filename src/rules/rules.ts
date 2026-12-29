import Papa from 'papaparse';

/** One class on the gym's timetable. Times are Bangkok local time, such as `2026-01-01T07:15`. */
export type TimetableClass = {
  title: string;
  type: string;
  start: string;
  end: string;
  zone: string | null;
};

/** `accepted` will carry the member's Rounds, Kit, Dog type and the rest of the result. */
export type Outcome = { kind: 'accepted' } | { kind: 'refused'; reason: 'wrong-file' };

const NEEDED_COLUMNS = ['name', 'checkin_datetime', 'class'];

/**
 * Works out a member's year from their file. The answer holds facts, never words to show.
 *
 * @param csv the text of the member's PushPress export
 * @param _today Bangkok date, such as `2026-12-25`
 */
export function applyRules(
  csv: string,
  _timetable: readonly TimetableClass[],
  _today: string,
): Outcome {
  const columns = Papa.parse<string[]>(csv, { preview: 1 }).data[0] ?? [];
  if (!NEEDED_COLUMNS.every((column) => columns.includes(column))) {
    return { kind: 'refused', reason: 'wrong-file' };
  }
  return { kind: 'accepted' };
}
