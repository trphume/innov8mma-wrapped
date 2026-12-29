// Lives out Rin's year and writes picks.json.
import fs from 'node:fs';
import { adultClasses, weekday, seeded } from '../../../tools/persona.mjs';

const random = seeded('competitor');
const byDay = new Map();
for (const c of adultClasses)
  if (c.start >= '2026')
    (
      byDay.get(c.start.slice(0, 10)) ??
      byDay.set(c.start.slice(0, 10), []).get(c.start.slice(0, 10))
    ).push(c);

const kind = (t) =>
  /fight team|^mma/i.test(t)
    ? 'mma'
    : /open mat/i.test(t)
      ? 'open'
      : /muay thai/i.test(t)
        ? /beginner/i.test(t)
          ? 'thaiEasy'
          : 'thai'
        : /fundamentals/i.test(t)
          ? 'bjjEasy'
          : /no.?gi/i.test(t) && !/gi &/i.test(t)
            ? 'nogi'
            : /jiu/i.test(t)
              ? 'gi'
              : 'other';

const camp = { mma: 10, thai: 5, nogi: 4, open: 2, gi: 0.4 };
const base = { mma: 6, thai: 5, nogi: 4, open: 2, gi: 1 };
const easy = { thai: 4, nogi: 4, mma: 2, gi: 2, open: 2 };
const rehab = { bjjEasy: 6, thaiEasy: 3, gi: 2, nogi: 1 };
const fun = { nogi: 6, gi: 3, open: 4, thai: 3, mma: 2 };

// from, to, chance of training that day, chance of a second class, chance of a third, taste
const periods = [
  ['01-01', '01-04', 0.5, 0.2, 0, easy],
  ['01-05', '02-01', 0.83, 0.42, 0, base],
  ['02-02', '02-15', 0.88, 0.57, 0.04, camp],
  ['02-16', '02-18', 0],
  ['02-19', '03-08', 0.91, 0.66, 0.07, camp],
  ['03-09', '03-12', 0.9, 0.12, 0, camp],
  ['03-13', '03-18', 0],
  ['03-19', '04-10', 0.55, 0.17, 0, easy],
  ['04-11', '04-19', 0],
  ['04-20', '05-03', 0.76, 0.33, 0, base],
  ['05-04', '05-26', 0.9, 0.61, 0.05, camp],
  ['05-27', '06-28', 0],
  ['06-29', '07-12', 0.47, 0.04, 0, rehab],
  ['07-13', '07-26', 0.68, 0.21, 0, { ...rehab, nogi: 4, thai: 2, mma: 1 }],
  ['07-27', '08-30', 0.86, 0.49, 0.02, camp],
  ['08-31', '09-06', 0.43, 0.1, 0, base],
  ['09-07', '10-11', 0.92, 0.68, 0.09, camp],
  ['10-12', '10-15', 0.85, 0.1, 0, camp],
  ['10-16', '10-22', 0],
  ['10-23', '11-01', 0.3, 0.1, 0, fun],
  ['11-02', '12-05', 0.79, 0.37, 0.02, fun],
  ['12-06', '12-08', 0],
  ['12-09', '12-25', 0.64, 0.23, 0, fun],
];

const picks = [];
const overlaps = (a, list) => list.some((b) => a.start < b.end && b.start < a.end);
const add = (day, c) => day.push(c);

for (
  let d = new Date('2026-01-01T00:00Z');
  d <= new Date('2026-12-25T00:00Z');
  d.setUTCDate(d.getUTCDate() + 1)
) {
  const date = d.toISOString().slice(0, 10),
    md = date.slice(5),
    classes = byDay.get(date) ?? [];
  const [, , train, second = 0, third = 0, taste] = periods.find(([a, b]) => md >= a && md <= b);
  const today = [];
  // one-offs: a class just for fun
  const special = { '05-16': /striking session/i, '12-15': /muay thai/i }[md];
  if (special) {
    const oneOff = classes.find((c) => special.test(c.title));
    if (oneOff) add(today, oneOff);
  }
  if (train) {
    const wd = weekday(date);
    const chance =
      wd === 'Sun' ? 0.15 : wd === 'Sat' ? train * 0.8 : wd === 'Fri' ? train * 0.85 : train;
    if (random() < chance) {
      let count = 1;
      if (random() < second) count = random() < third / (second || 1) ? 3 : 2;
      while (today.length < count) {
        const open = classes.filter((c) => taste[kind(c.title)] && !overlaps(c, today));
        if (!open.length) break;
        // Rin likes the 8:30 and late-afternoon slots; a 7:15 start is rare.
        const weight = (c) =>
          taste[kind(c.title)] *
          (c.start.slice(11) === '07:15'
            ? 0.1
            : c.start.slice(11) === '17:00' && taste !== rehab
              ? 0.15
              : 1) *
          (today.some((t) => t.start.slice(11, 13) < '12') === c.start.slice(11, 13) < '12' &&
          today.length
            ? 0.2
            : 1);
        let r = random() * open.reduce((s, c) => s + weight(c), 0);
        add(today, open.find((c) => (r -= weight(c)) <= 0) ?? open.at(-1));
      }
    }
  }
  picks.push(...today.map(({ start, title }) => ({ start, title })));
}
picks.sort((a, b) => a.start.localeCompare(b.start));
fs.writeFileSync(new URL('picks.json', import.meta.url), JSON.stringify(picks, null, 1) + '\n');
