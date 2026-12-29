// Lives out Joren's three months (see persona.md) and writes picks.json.
import fs from 'node:fs';
import { adultClasses, weekday, seeded } from '../../../tools/persona.mjs';

const random = seeded('three-month-visitor');

const kind = (title) =>
  /fight team/i.test(title)
    ? 'fight'
    : /mma/i.test(title)
      ? 'mma'
      : /muay thai.*beginner/i.test(title)
        ? 'mtb'
        : /muay thai/i.test(title)
          ? 'mt'
          : /wrestling/i.test(title)
            ? 'wrestling'
            : /open mat/i.test(title)
              ? 'open'
              : /no ?-?gi/i.test(title)
                ? 'nogi'
                : 'gi';

// am / pm: chance of going. w: how much each kind appeals. sat: chance of a first and second Saturday class.
const periods = [
  {
    from: '2026-08-12',
    to: '2026-08-23',
    am: 0.3,
    pm: 0.8,
    sat: [0.8, 0.1],
    w: { mt: 5, mtb: 3, nogi: 4, mma: 1 },
  },
  {
    from: '2026-08-24',
    to: '2026-09-13',
    am: 0.86,
    pm: 0.92,
    sat: [0.93, 0.5],
    w: { mt: 5, nogi: 7, mma: 5, fight: 1, open: 4 },
  },
  { from: '2026-09-14', to: '2026-09-14', am: 1, pm: 0, sat: [0, 0], w: { mt: 1 } },
  { from: '2026-09-15', to: '2026-09-18', am: 0, pm: 0, sat: [0, 0], w: {} },
  { from: '2026-09-19', to: '2026-09-20', am: 0, pm: 0, sat: [0.6, 0], w: { nogi: 1, mt: 1 } },
  {
    from: '2026-09-21',
    to: '2026-10-05',
    am: 0.91,
    pm: 0.95,
    sat: [0.95, 0.6],
    w: { mt: 4, nogi: 7, mma: 8, fight: 7, open: 4 },
  },
  { from: '2026-10-06', to: '2026-10-06', am: 0, pm: 1, sat: [0, 0], w: { mt: 1, fight: 2 } },
  { from: '2026-10-07', to: '2026-10-13', am: 0, pm: 0, sat: [0, 0], w: {} },
  {
    from: '2026-10-14',
    to: '2026-10-20',
    am: 0.8,
    pm: 0.95,
    sat: [1, 0.7],
    w: { mt: 4, nogi: 5, mma: 3, fight: 5, open: 3 },
  },
  { from: '2026-10-21', to: '2026-10-23', am: 0, pm: 0, sat: [0, 0], w: {} },
  { from: '2026-10-24', to: '2026-11-01', am: 0.5, pm: 0.62, sat: [0.8, 0], w: { mt: 5, mtb: 3 } },
  {
    from: '2026-11-02',
    to: '2026-11-07',
    am: 0.9,
    pm: 0.93,
    sat: [1, 1],
    w: { mt: 5, nogi: 4, mma: 3, fight: 4, open: 2 },
  },
];

// Things that happened once, whatever the dice say.
const fixed = {
  '2026-09-09': /gi - fundamentals/i, // borrowed a flatmate's gi, never again
};

const pickFrom = (options, w) => {
  const weighted = options.map((c) => [c, w[kind(c.title)] ?? 0]).filter(([, n]) => n > 0);
  let roll = random() * weighted.reduce((sum, [, n]) => sum + n, 0);
  return weighted.find(([, n]) => (roll -= n) <= 0)?.[0];
};

const picks = [];
for (const p of periods) {
  for (let t = Date.parse(p.from); t <= Date.parse(p.to); t += 86400000) {
    const day = new Date(t).toISOString().slice(0, 10);
    const classes = adultClasses.filter((c) => c.start.startsWith(day));
    if (!classes.length) continue;
    const chosen = [];
    if (weekday(day) === 'Sat') {
      if (random() < p.sat[0]) chosen.push(pickFrom(classes, p.w));
      if (chosen[0] && random() < p.sat[1])
        chosen.push(
          pickFrom(
            classes.filter((c) => c.start >= chosen[0].end || c.end <= chosen[0].start),
            p.w,
          ),
        );
    } else {
      // Tired by Friday: the morning is the first thing to go.
      const tired = weekday(day) === 'Fri' ? 0.75 : 1;
      if (random() < p.am * tired)
        chosen.push(
          pickFrom(
            classes.filter((c) => c.start.slice(11) < '12:00'),
            p.w,
          ),
        );
      if (random() < p.pm) {
        const evening = classes.filter((c) => c.start.slice(11) >= '12:00');
        const odd = fixed[day] && evening.find((c) => fixed[day].test(c.title));
        chosen.push(odd || pickFrom(evening, p.w));
      }
    }
    picks.push(...chosen.filter(Boolean).map((c) => ({ start: c.start, title: c.title })));
  }
}

fs.writeFileSync(new URL('picks.json', import.meta.url), JSON.stringify(picks, null, 1) + '\n');
