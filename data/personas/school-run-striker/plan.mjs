import fs from 'node:fs';
import {adultClasses, weekday, seeded} from '../../../tools/persona.mjs';

const random = seeded('school-run-striker');
const classes = adultClasses.filter(c => /muay thai/i.test(c.title) && c.start >= '2026' && c.start.slice(11) === '08:30' && !['Sat', 'Sun'].includes(weekday(c.start)));

// Each stretch of the year: Monday it begins, and what a week in it looks like.
// usual = Tue/Thu habit; a list = the exact days attended that week.
const periods = [
  ['2026-01-05', 'usual'],
  ['2026-01-26', []],                    // stomach bug, Teo then Marit (missed the week)
  ['2026-02-02', 'usual'],
  ['2026-02-16', ['Wed']],               // half-term
  ['2026-02-23', 'usual'],
  ['2026-03-16', ['Thu']],               // deadline
  ['2026-03-23', []],
  ['2026-03-30', 'usual'],
  ['2026-04-06', []],                    // Songkran break
  ['2026-04-20', 'usual'],
  ['2026-05-11', ['Tue', 'Thu', 'Fri']], // partner home
  ['2026-05-18', 'usual'],
  ['2026-06-22', []],                    // abroad
  ['2026-07-20', ['Thu']],               // home, camps
  ['2026-07-27', ['Mon', 'Wed']],
  ['2026-08-03', []],
  ['2026-08-10', ['Tue']],
  ['2026-08-17', ['Tue', 'Wed', 'Fri']], // term starts, keen
  ['2026-08-24', 'usual'],
  ['2026-09-07', []],                    // Juno has flu
  ['2026-09-14', 'usual'],
  ['2026-10-12', []],                    // half-term trip
  ['2026-10-19', ['Fri']],
  ['2026-10-26', 'usual'],
  ['2026-11-09', ['Mon', 'Tue', 'Thu']], // partner covers drop-off
  ['2026-11-16', 'usual'],
  ['2026-11-30', ['Fri']],               // school play
  ['2026-12-07', 'usual'],
  ['2026-12-14', ['Tue']],               // school closed
  ['2026-12-21', ['Wed']],
];

const picks = [];
for (let monday = Date.parse('2026-01-05'); monday <= Date.parse('2026-12-21'); monday += 7 * 864e5) {
  const week = new Date(monday).toISOString().slice(0, 10);
  let days = periods.findLast(([from]) => from <= week)[1];
  if (days === 'usual') {
    days = ['Tue', 'Thu'].map(day => {
      const r = random();
      if (r < 0.07) return null;                            // sick child, meeting, no sleep
      if (r < 0.19) return day === 'Tue' ? 'Wed' : 'Fri';   // swapped day
      return day;
    }).filter(Boolean);
    if (random() < 0.07) days.push('Mon');                  // an extra one
  }
  for (const c of classes) {
    const offset = (Date.parse(c.start.slice(0, 10)) - monday) / 864e5;
    if (offset >= 0 && offset < 5 && days.includes(weekday(c.start))) picks.push({start: c.start, title: c.title});
  }
}
fs.writeFileSync(new URL('picks.json', import.meta.url), JSON.stringify(picks, null, 1));
