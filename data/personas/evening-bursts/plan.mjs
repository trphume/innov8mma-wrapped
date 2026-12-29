import fs from 'node:fs';
import { adultClasses, weekday, seeded } from '../../../tools/persona.mjs';

const random = seeded('evening-bursts');
const thai = (c) => /muay thai/i.test(c.title);
const bjj = (c) => /jiu-jitsu/i.test(c.title) && !/open mat/i.test(c.title);
const noGi = (c) => bjj(c) && /no ?gi/i.test(c.title) && !/& nogi/i.test(c.title);
const evening = adultClasses.filter((c) => c.start >= '2026-01-01' && c.start.slice(11) >= '17:00');
const picks = new Map();
const add = (c) => picks.set(`${c.start}|${c.title}`, { start: c.start, title: c.title });
const day = (d) => evening.filter((c) => c.start.slice(0, 10) === d);
const choose = (list) => list[Math.floor(random() * list.length)];
const addDays = (d, n) =>
  new Date(Date.parse(`${d}T00:00Z`) + n * 864e5).toISOString().slice(0, 10);
// Fridays are for clients and friends more often than not.
const appeal = { Mon: 1, Tue: 0.95, Wed: 0.85, Thu: 0.9, Fri: 0.4 };

// from, to, evenings per week (low, high), share of Muay Thai, chance of staying for a second class
function burst(from, to, low, high, thaiShare, double, bjjKind = bjj) {
  for (let monday = from; monday <= to; monday = addDays(monday, 7)) {
    const target = low + Math.floor(random() * (high - low + 1));
    const days = [0, 1, 2, 3, 4]
      .map((i) => addDays(monday, i))
      .filter((d) => d <= to && day(d).length)
      .map((d) => [random() / appeal[weekday(d)], d])
      .toSorted((a, b) => a[0] - b[0])
      .slice(0, target);
    for (const [, d] of days) {
      if (random() < 0.08) continue; // meant to go, didn't
      const want = random() < thaiShare ? thai : bjjKind;
      const options = day(d).filter(want);
      if (!options.length) continue;
      const first = choose(options);
      add(first);
      if (random() < double) {
        const next = day(d).filter(
          (c) => c.start >= first.end && (want === thai ? bjjKind : thai)(c),
        );
        if (next.length) add(next[0]);
      }
    }
  }
}
const once = (d, match) => {
  for (let i = 0; i < 14; i++) {
    const found = day(addDays(d, i)).find(match);
    if (found) return add(found);
  }
  throw new Error(`no class near ${d}`);
};

// Weeks run from Monday. The first starts on Tuesday the 6th.
once('2026-01-06', thai);
burst('2026-01-12', '2026-02-08', 2, 4, 0.8, 0.1);
once('2026-02-19', thai);
burst('2026-03-02', '2026-03-29', 3, 4, 0.45, 0.35);
once('2026-04-22', thai);
burst('2026-05-04', '2026-06-03', 3, 4, 0.6, 0.2);
once('2026-06-04', bjj); // the rib
once('2026-06-23', thai);
burst('2026-07-06', '2026-07-19', 2, 3, 1, 0);
burst('2026-07-20', '2026-08-09', 2, 4, 0.55, 0.15, noGi);
once('2026-08-25', thai);
once('2026-08-27', noGi);
burst('2026-09-14', '2026-10-04', 4, 5, 0.5, 0.35);
once('2026-10-07', thai); // and then the bad som tam
burst('2026-10-12', '2026-10-18', 2, 2, 0.6, 0);
once('2026-09-24', (c) => /^mma/i.test(c.title));
once('2026-11-03', thai);
burst('2026-11-16', '2026-12-04', 2, 4, 0.55, 0.2);
once('2026-12-09', bjj);
once('2026-12-17', thai);
once('2026-12-22', thai);

// The odd-one-out MMA class can clash with a regular pick that evening; MMA wins.
const all = [...picks.values()];
const mma = all.filter((p) => /^mma/i.test(p.title));
const out = all.filter(
  (p) => !mma.some((m) => m !== p && m.start.slice(0, 10) === p.start.slice(0, 10)),
);
out.sort((a, b) => a.start.localeCompare(b.start));
fs.writeFileSync(new URL('./picks.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
