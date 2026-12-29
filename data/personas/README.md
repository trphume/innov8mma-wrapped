# Simulated members

Invented people with invented training histories, used to check that ideas work for more than one member. Nobody here is real. Every class they attended really was on the gym's timetable.

Each folder holds:

- `persona.md`: who they are and what happened in their year
- `persona.json`: `{"name": "...", "summary": "one sentence"}`
- `plan.mjs`: the script that lives out the year and writes `picks.json`
- `picks.json`: `[{"start": "2026-03-02T18:30", "title": "Muay Thai - All Levels"}]`
- `<slug>.csv`: the result, shaped like a real PushPress export. Every `id` starts with `sim_`. A commit with rows that have no such id is refused, in a test as well

Rebuild one with `node data/personas/<slug>/plan.mjs && node tools/persona.mjs build <slug>`.

## Timetable facts

- Members can only attend classes on the timetable. See what ran with `node tools/persona.mjs list --from 2026-03-02 --to 2026-03-08`.
- Starts are 7:15 and 8:30 in the morning, then 16:00 to 19:00 on weekdays. Saturdays run 9:00 to about 17:00. Sunday is almost always empty. There is no weekday lunchtime class.
- Adult classes are Brazilian Jiu-Jitsu (gi, no-gi, mixed), Muay Thai, MMA and a few open mats. Titles change during the year, so match on words such as `muay thai`, never on one exact title.
- `tools/persona.mjs` exports `adultClasses`, `weekday(start)` and `seeded(text)` (a repeatable random function).
