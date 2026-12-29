// Seven classes, each chosen by hand. Run: node data/personas/just-started/plan.mjs
import fs from 'node:fs';

const MT = 'Muay Thai - Beginners';
const picks = [
  ['2026-11-10T17:00', MT],                                          // first visit, early shift
  ['2026-11-12T17:00', MT],                                          // back while the nerve lasted
  ['2026-11-21T10:00', 'Muay Thai - All Levels'],                    // only Saturday free after late shifts
  ['2026-11-25T17:00', 'Brazilian Jiu-Jitsu - Gi - Fundamentals'],   // borrowed gi, on a suggestion
  ['2026-12-08T17:00', MT],                                          // back after cover shifts and a cold
  ['2026-12-17T17:00', 'Brazilian Jiu-Jitsu - No Gi - Fundamentals'], // grappling without the jacket
  ['2026-12-22T17:00', MT],                                          // bought hand wraps
].map(([start, title]) => ({start, title}));

fs.writeFileSync(new URL('picks.json', import.meta.url), `${JSON.stringify(picks, null, 1)}\n`);
