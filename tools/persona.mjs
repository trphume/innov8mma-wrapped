// Simulated members. Turns a list of picked classes into a CSV shaped like a real PushPress export.
//   node tools/persona.mjs list --from 2026-03-02 --to 2026-03-08 [--match "muay thai"] [--from-time 16:00] [--to-time 20:00]
//   node tools/persona.mjs build <slug>     reads data/personas/<slug>/{persona.json,picks.json}, writes data/personas/<slug>/<slug>.csv
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LAST_DAY = '2026-12-25';
const EXPORTED_AT = '2026-12-25 2:00 AM'; // PushPress writes the export time into every class_datetime
export const timetable = JSON.parse(
  fs.readFileSync(path.join(root, 'data/timetable-2026.json'), 'utf8'),
);
// Adult classes in the window. A class is identified by start + title.
export const adultClasses = timetable.filter(
  (c) => c.start.slice(0, 10) <= LAST_DAY && !/junior|kids|age 8/i.test(`${c.title} ${c.type}`),
);
export const weekday = (start) =>
  new Date(`${start.slice(0, 10)}T00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    timeZone: 'UTC',
  });

// Small seeded random so a persona can be rebuilt exactly.
export const seeded = (text) => {
  let h = 1779033703;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353);
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
};

const twoDigits = (n) => String(n).padStart(2, '0');
const pushpressTime = (d) => {
  const h = d.getUTCHours();
  return `${d.getUTCFullYear()}-${twoDigits(d.getUTCMonth() + 1)}-${twoDigits(d.getUTCDate())} ${h % 12 || 12}:${twoDigits(d.getUTCMinutes())} ${h < 12 ? 'AM' : 'PM'}`;
};
const cell = (v) => (/[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);

function list(args) {
  const opt = (k) => {
    const i = args.indexOf(`--${k}`);
    return i < 0 ? undefined : args[i + 1];
  };
  const [from, to, match, t0, t1] = ['from', 'to', 'match', 'from-time', 'to-time'].map(opt);
  for (const c of adultClasses) {
    if ((from && c.start.slice(0, 10) < from) || (to && c.start.slice(0, 10) > to)) continue;
    if (match && !c.title.toLowerCase().includes(match.toLowerCase())) continue;
    if ((t0 && c.start.slice(11) < t0) || (t1 && c.start.slice(11) > t1)) continue;
    console.log(`${weekday(c.start)} ${c.start} to ${c.end.slice(11)}  ${c.title}`);
  }
}

function build(slug) {
  const dir = path.join(root, 'data/personas', slug);
  const { name } = JSON.parse(fs.readFileSync(path.join(dir, 'persona.json'), 'utf8'));
  const picks = JSON.parse(fs.readFileSync(path.join(dir, 'picks.json'), 'utf8')).toSorted((a, b) =>
    a.start.localeCompare(b.start),
  );
  const byKey = new Map(adultClasses.map((c) => [`${c.start}|${c.title}`, c]));
  const problems = [];
  let previous;
  const rows = picks.map((p) => {
    const c = byKey.get(`${p.start}|${p.title}`);
    if (!c) {
      problems.push(`not on the timetable: ${p.start} ${p.title}`);
      return null;
    }
    if (previous && c.start < previous.end)
      problems.push(`overlaps ${previous.start} ${previous.title}: ${c.start} ${c.title}`);
    previous = c;
    return c;
  });
  if (problems.length) {
    console.error(`${problems.length} problems\n${problems.slice(0, 20).join('\n')}`);
    process.exit(1);
  }
  const random = seeded(slug),
    id = () => Array.from({ length: 24 }, () => Math.floor(random() * 16).toString(16)).join('');
  const lines = rows.map((c) => {
    const minutesBefore = Math.floor(random() * 26) - 5; // an even, made-up spread: 20 minutes early to 5 late
    const at = new Date(Date.parse(`${c.start}:00Z`) - minutesBefore * 60000);
    return [
      `sim_${id()}`,
      name,
      pushpressTime(at),
      c.title,
      EXPORTED_AT,
      '',
      random() < 0.85 ? 'staff_app_ios' : 'member_app_iOS',
    ]
      .map(cell)
      .join(',');
  });
  fs.writeFileSync(
    path.join(dir, `${slug}.csv`),
    `id,name,checkin_datetime,class,class_datetime,penalty_checkin,source\n${lines.join('\n')}\n`,
  );
  const months = {};
  for (const c of rows) months[c.start.slice(0, 7)] = (months[c.start.slice(0, 7)] ?? 0) + 1;
  console.log(`${rows.length} classes, ${rows[0]?.start} to ${rows.at(-1)?.start}`);
  console.log(months);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'list') list(args);
  else if (command === 'build') build(args[0]);
  else console.log('usage: persona.mjs list|build');
}
