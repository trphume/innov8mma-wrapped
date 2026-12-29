import fs from 'node:fs';
import {adultClasses, weekday, seeded} from '../../../tools/persona.mjs';

const random = seeded('gi-after-work');
const evenings = adultClasses.filter(c => c.start.slice(11) >= '17:00' && !['Sat', 'Sun'].includes(weekday(c.start)));
const jiuJitsu = evenings.filter(c => /jiu-jitsu/i.test(c.title));

// Each stretch of the year: Monday it begins, and what a week in it looks like.
// usual = Monday plus most weeks a second evening; a list = the exact days attended that week.
const periods = [
  ['2026-01-05', ['Tue', 'Fri']],        // no Monday jiu-jitsu in January
  ['2026-01-12', ['Fri']],
  ['2026-01-19', ['Tue', 'Fri']],
  ['2026-01-26', ['Tue']],
  ['2026-02-02', 'usual'],
  ['2026-02-09', []],                    // site week
  ['2026-02-16', 'usual'],
  ['2026-03-02', 'keen'],                // permit held up, a month without site work
  ['2026-03-30', 'usual'],
  ['2026-04-13', []],                    // Songkran at the orchard
  ['2026-04-20', 'usual'],
  ['2026-05-25', []],                    // site week
  ['2026-06-01', 'usual'],
  ['2026-07-06', []],                    // site week, then a holiday by the sea
  ['2026-07-20', 'usual'],
  ['2026-08-31', []],                    // site week
  ['2026-09-07', 'usual'],
  ['2026-10-19', []],                    // site week
  ['2026-10-26', 'usual'],
  ['2026-12-07', []],                    // site week, the last pour of the year
  ['2026-12-14', ['Mon', 'Fri']],
  ['2026-12-21', ['Mon', 'Wed']],
];

const picks = [];
for (let monday = Date.parse('2026-01-05'); monday <= Date.parse('2026-12-21'); monday += 7 * 864e5) {
  const week = new Date(monday).toISOString().slice(0, 10);
  let days = periods.findLast(([from]) => from <= week)[1];
  if (days === 'keen') days = ['Mon', 'Wed', random() < 0.5 ? 'Thu' : 'Tue', ...(random() < 0.6 ? ['Fri'] : [])];
  if (days === 'usual') {
    const second = random();
    days = [random() < 0.88 ? 'Mon' : 'Tue', ...(second < 0.22 ? ['Wed'] : second < 0.6 ? ['Fri'] : second < 0.86 ? ['Thu'] : [])];
  }
  for (const day of days) {
    const date = new Date(monday + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(day) * 864e5).toISOString().slice(0, 10);
    const options = jiuJitsu.filter(c => c.start.startsWith(date));
    if (!options.length) continue;
    // At home on Mondays, so the 17:00 class is possible. Other days it is whatever runs after 18:00, gi or not,
    // and the 17:00 class only when there is nothing later.
    const early = day === 'Mon' && random() < 0.3;
    const chosen = early ? options[0] : options.find(c => c.start.slice(11) >= '18:00') ?? options[0];
    picks.push({start: chosen.start, title: chosen.title});
  }
}

// The one Muay Thai class, instead of that evening's jiu-jitsu.
const once = evenings.find(c => c.start.startsWith('2026-06-10') && /muay thai/i.test(c.title) && !/beginner/i.test(c.title));
const rest = picks.filter(p => !p.start.startsWith('2026-06-10'));
fs.writeFileSync(new URL('picks.json', import.meta.url), JSON.stringify([...rest, {start: once.start, title: once.title}].sort((a, b) => a.start.localeCompare(b.start)), null, 1) + '\n');
