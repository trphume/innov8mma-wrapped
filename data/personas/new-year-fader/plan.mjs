import fs from 'node:fs';
import { adultClasses, weekday, seeded } from '../../../tools/persona.mjs';

const random = seeded('new-year-fader');
const DAY = 864e5;
const addDays = (date, n) =>
  new Date(Date.parse(`${date}T00:00Z`) + n * DAY).toISOString().slice(0, 10);

const isThai = (c) => /muay thai/i.test(c.title);
const isBjj = (c) => /jiu-jitsu/i.test(c.title) && !/open mat/i.test(c.title);
const time = (c) => c.start.slice(11);
// After-work Muay Thai on weekdays; late morning (or afternoon, after a lie-in) on Saturdays.
const usual = (c) =>
  weekday(c.start) === 'Sat' ? ['08:30', '10:00', '16:30'].includes(time(c)) : time(c) === '18:30';

// Each period: classes per week (one entry per week, in order) and how much each day appeals.
const periods = [
  {
    from: '2026-01-05',
    perWeek: [4, 5, 4, 3],
    days: { Mon: 5, Tue: 4, Wed: 4, Thu: 4, Fri: 1.5, Sat: 4 },
    bjj: 0.17,
  },
  {
    from: '2026-02-02',
    perWeek: [4, 3, 3, 1],
    days: { Mon: 3, Tue: 4, Wed: 2, Thu: 4, Fri: 1, Sat: 4 },
    bjj: 0.11,
  },
  {
    from: '2026-03-02',
    perWeek: [3, 2, 3, 1, 2, 2],
    days: { Mon: 1, Tue: 4, Wed: 1.5, Thu: 3, Fri: 0.5, Sat: 5 },
    bjj: 0.04,
  },
  { from: '2026-04-13', perWeek: [0, 0], days: {}, bjj: 0 },
  { from: '2026-04-27', perWeek: [2, 1, 0, 1, 1], days: { Tue: 1, Thu: 1.5, Sat: 6 }, bjj: 0 },
];
// Days he could not have trained.
const away = [
  ['2026-02-23', '2026-02-27'],
  ['2026-04-10', '2026-04-26'],
];

const picks = [];
const pick = (c) => picks.push({ start: c.start, title: c.title });
const weighted = (items, weight) => {
  let r = random() * items.reduce((s, x) => s + weight(x), 0);
  return items.find((x) => (r -= weight(x)) <= 0) ?? items.at(-1);
};

for (const { from, perWeek, days, bjj } of periods)
  perWeek.forEach((count, week) => {
    const monday = addDays(from, week * 7);
    let open = Array.from({ length: 6 }, (_, i) => addDays(monday, i)).filter(
      (d) => days[weekday(d)] && !away.some(([a, b]) => d >= a && d <= b),
    );
    for (let n = 0; n < count && open.length; n++) {
      const date = weighted(open, (d) => days[weekday(d)]);
      open = open.filter((d) => d !== date);
      const onDay = adultClasses.filter((c) => c.start.startsWith(date) && usual(c));
      const wantBjj = random() < bjj;
      let choices = onDay.filter(wantBjj ? isBjj : isThai);
      if (!choices.length) choices = onDay.filter(isThai);
      if (choices.length) pick(choices[Math.floor(random() * choices.length)]);
    }
  });

// One-offs from the story.
const once = (date, at, match) => {
  const found = adultClasses.find((c) => c.start === `${date}T${at}` && match(c));
  if (!found) throw new Error(`no class ${date} ${at}`);
  if (!picks.some((p) => p.start.startsWith(date))) pick(found);
};
once('2026-06-02', '18:30', isThai); // last evening before flying home
once('2026-06-27', '10:00', isThai); // back from Leeds, jet-lagged resolve
once('2026-07-09', '18:30', isThai); // the last of the run
once('2026-11-07', '10:00', isThai); // the lonely visit

picks.sort((a, b) => a.start.localeCompare(b.start));
fs.writeFileSync(new URL('picks.json', import.meta.url), `${JSON.stringify(picks, null, 1)}\n`);
