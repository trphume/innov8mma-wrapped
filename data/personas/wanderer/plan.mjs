import fs from 'node:fs';
import { adultClasses, weekday, seeded } from '../../../tools/persona.mjs';

const random = seeded('wanderer');
const day = (c) => c.start.slice(0, 10);
const kind = (c) => {
  const t = c.title.toLowerCase();
  if (t.includes('fight team')) return null; // not for a drop-in hobbyist
  if (t.includes('open mat')) return 'open';
  if (t.includes('wrestling')) return 'wrestling';
  if (t.includes('mma')) return 'mma';
  if (t.includes('muay')) return t.includes('beginners') ? 'thai-beg' : 'thai';
  if (t.includes('fundamentals')) return t.includes('no gi') ? 'nogi-fund' : 'gi-fund';
  if (t.includes('& nogi')) return 'mixed';
  return /no ?gi/.test(t) ? 'nogi' : 'gi';
};
const slot = (c) =>
  weekday(c.start) === 'Sat' || weekday(c.start) === 'Sun'
    ? 'weekend'
    : c.start.slice(11) < '12:00'
      ? 'am'
      : 'pm';

// from, to, classes, how much each slot suits that stretch of the year
const periods = [
  ['01-02', '02-08', 7, { am: 1, pm: 1, weekend: 1.3 }],
  ['02-09', '03-29', 7, { am: 0.7, pm: 1, weekend: 0.8 }],
  ['03-30', '04-19', 1, { am: 1, pm: 0.4, weekend: 0.2 }],
  ['04-20', '05-10', 6, { am: 1, pm: 1, weekend: 0.7 }],
  ['05-11', '06-30', 9, { am: 1.6, pm: 0.12, weekend: 1.4 }],
  ['08-03', '09-27', 14, { am: 1, pm: 1.1, weekend: 1 }],
  ['09-28', '11-01', 3, { am: 1, pm: 0.8, weekend: 0.5 }],
  ['11-02', '12-25', 8, { am: 1, pm: 0.8, weekend: 0.35 }],
];

const taken = new Map(),
  tried = {};
const add = (c) => {
  taken.set(day(c), c);
  tried[kind(c)] = (tried[kind(c)] ?? 0) + 1;
};
const near = (d, n) =>
  [...taken.keys()].filter((k) => Math.abs(Date.parse(k) - Date.parse(d)) <= n * 864e5).length;
const weighted = (items, weight) => {
  const w = items.map(weight);
  let r = random() * w.reduce((a, b) => a + b, 0);
  return items.find((_, i) => (r -= w[i]) < 0) ?? items.at(-1);
};

for (const [from, to, count, suits] of periods) {
  const pool = adultClasses.filter(
    (c) => day(c) >= `2026-${from}` && day(c) <= `2026-${to}` && kind(c),
  );
  // each week gets its own luck: some are wide open, some are swallowed by work
  const luck = new Map();
  const week = (c) => Math.floor((Date.parse(day(c)) - Date.parse('2025-12-29')) / 6048e5);
  for (const c of pool)
    if (!luck.has(week(c))) luck.set(week(c), [0.08, 0.3, 1, 2.6][Math.floor(random() * 4)]);
  for (let n = 0; n < count; n++) {
    const free = pool.filter((c) => !taken.has(day(c)) && near(day(c), 3) < 3);
    const days = [...new Set(free.map(day))];
    const date = weighted(days, (d) => {
      const c = free.find((x) => day(x) === d);
      return (
        luck.get(week(c)) *
        Math.max(
          ...free
            .filter((x) => day(x) === d)
            .map((x) => suits[slot(x)] * (slot(x) === 'weekend' ? 2.4 : 1)),
        )
      );
    });
    const options = free.filter((c) => day(c) === date);
    // the less often they have done something, the more it tempts them; classes per kind are evened out first
    add(
      weighted(
        options,
        (c) =>
          (suits[slot(c)] * (c.title.toLowerCase().includes('open mat') ? 5 : 1)) /
          (1 + (tried[kind(c)] ?? 0)) ** 1.4 /
          options.filter((o) => kind(o) === kind(c)).length,
      ),
    );
  }
}

const picks = [...taken.values()]
  .map(({ start, title }) => ({ start, title }))
  .toSorted((a, b) => a.start.localeCompare(b.start));
fs.writeFileSync(new URL('picks.json', import.meta.url), JSON.stringify(picks, null, 1) + '\n');
console.log(tried, picks.map((p) => `${weekday(p.start)} ${p.start} ${p.title}`).join('\n'));
