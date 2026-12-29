# The 2026 timetable: fresh copy and audit

Fetched and checked 27 Dec 2026. The clean copy is `data/timetable-2026.json`: 2,325 classes, 1 Jan to 30 Dec 2026.

## Verdict

The 2026 timetable is safe to build on.

- The live fetch worked, and nothing changed since the copy taken on 25 Dec. No class was added, removed, renamed or moved.
- The data is clean. There are no duplicates, no same-name overlaps and no odd lengths or start times.
- The code reads the style and the gi or no-gi of every title correctly. One title has a wrong `type`, but the code reads the title first, so it does no harm.
- One kind of case is truly ambiguous: 52 mornings with two gi classes of the same name, 75 minutes apart. Only a check-in more than 37 minutes away from its class goes wrong there.
- The app must handle six things. They are listed next.

## What the app must handle

1. **Two morning gi classes with one name.** See "Ambiguous cases" below.
2. **One class, several spellings.** `NoGi`, `No Gi`, `NoGI` and `No Gi -All Levels` are the same class. An export may not spell it the way the timetable does. Use the full normalising rule in `data-sources.md`.
3. **Counting kinds of class.** Counting raw titles would make those four spellings four kinds of class. Adults have 22 raw titles but 18 after normalising. The February renaming would also make `Muay Thai` and `Muay Thai - All Levels` two kinds. Count style, gi or no-gi, and level instead.
4. **Two check-ins, one class.** If two check-ins on one day pick the same class, its hours count twice. Each class should be used once per member. How often this happens in real exports is unconfirmed.
5. **Classes after 25 Dec.** 27 adult classes run from 26 to 30 Dec. The invented members' year stops at 25 Dec, but the app must match these too.
6. **Kids classes.** `adultClasses` leaves them out, because the simulated members are adults. The app does not need that filter: it matches by title, and no kids title is the same as an adult one. A junior member's file then works like any other.

## Ambiguous cases

Check-in time has to choose when one normalised title runs more than once on a day. That happens 416 times, on 311 days, and never with kids classes. 411 are pairs and 5 are threes.

| Smallest gap between starts | Times |
| --------------------------- | ----- |
| 75 minutes                  | 52    |
| 5 h 30                      | 4     |
| 6 h 30                      | 43    |
| 8 h                         | 5     |
| 10 h                        | 282   |
| 10 h 30                     | 8     |
| 11 h 15                     | 22    |

The 52 close ones are all `Brazilian Jiu-Jitsu - Gi - All Levels` at 7:15 to 8:15 and again at 8:30 to 10:00. They fall on 48 Tuesdays (3 Feb to 29 Dec) and 4 Thursdays (3 to 24 Dec).

I tried a check-in from 60 minutes before to 120 minutes after the start, for all 1,979 adult classes. The closest start was always right up to 37 minutes either way. From 38 minutes it was wrong only on those 52 mornings. A wrong pick there also gives the wrong length, 60 minutes instead of 90 or the reverse.

- **Check-in from 7:46 to 7:59:** more than 30 minutes from both starts, so late for the first class or very early for the second. It cannot be settled with confidence.
- **Check-in entered by staff after the 7:15 class:** it looks like an on-time check-in for 8:30. Nothing in the data shows the mistake. Whether staff do this is unconfirmed.

**Suggestion:** when the check-in is more than 30 minutes from the start of the chosen class, treat it as unsure and send the tracking event. The 30 minutes is a judgement, not a measured limit. It also catches a class that is missing while another with the same name ran that day.

Two more kinds cannot be counted from the timetable:

- **No class that day.** The copy has nothing on 25 Dec, 31 Dec or any Sunday from 1 Feb. A check-in on one of those days cannot be matched.
- **A name that is not on the timetable.** Private sessions and hidden classes would not be in a public calendar. Whether members can have such rows is unconfirmed.

## Titles

There are 30 titles, or 24 after normalising. "Style" is what `art` returns and "Gi or no-gi" is what `wearOf` returns. The code only uses "Gi or no-gi" for jiu-jitsu.

### Adults: 22 titles, 1,979 classes

| Title                                          | Classes | First  | Last   | Minutes          | Style     | Gi or no-gi |
| ---------------------------------------------- | ------- | ------ | ------ | ---------------- | --------- | ----------- |
| `Brazilian Jiu-Jitsu - Gi`                     | 27      | 1 Jan  | 30 Jan | 60 x9, 90 x18    | jiu-jitsu | gi          |
| `Brazilian Jiu-Jitsu - GI`                     | 10      | 22 May | 24 Jul | 90               | jiu-jitsu | gi          |
| `Brazilian Jiu-Jitsu - Gi - All Levels`        | 274     | 2 Feb  | 29 Dec | 60 x104, 90 x170 | jiu-jitsu | gi          |
| `Brazilian Jiu-Jitsu - Gi - Fundamentals`      | 172     | 2 Feb  | 30 Dec | 60               | jiu-jitsu | gi          |
| `Brazilian Jiu-Jitsu - Gi & NoGi - All Levels` | 47      | 7 Feb  | 26 Dec | 90               | jiu-jitsu | either      |
| `Brazilian Jiu-Jitsu - No Gi`                  | 43      | 1 Jan  | 24 Jul | 90               | jiu-jitsu | no-gi       |
| `Brazilian Jiu-Jitsu - No Gi - All Levels`     | 44      | 5 Feb  | 30 Dec | 60 x12, 90 x32   | jiu-jitsu | no-gi       |
| `Brazilian Jiu-Jitsu - No Gi - Fundamentals`   | 65      | 19 May | 29 Dec | 60               | jiu-jitsu | no-gi       |
| `Brazilian Jiu-Jitsu - No Gi -All Levels`      | 4       | 5 Dec  | 26 Dec | 90               | jiu-jitsu | no-gi       |
| `Brazilian Jiu-Jitsu - NoGi - All Levels`      | 85      | 2 Feb  | 30 Dec | 90               | jiu-jitsu | no-gi       |
| `Brazilian Jiu-Jitsu - NoGI - All Levels`      | 18      | 31 Jul | 27 Nov | 90               | jiu-jitsu | no-gi       |
| `Brazilian Jiu-Jitsu - Open Mat `              | 4       | 4 Jan  | 25 Jan | 90               | jiu-jitsu | either      |
| `MMA`                                          | 173     | 1 Jan  | 28 Nov | 90               | mma       | either      |
| `MMA - ALL LEVELS`                             | 22      | 30 Nov | 30 Dec | 60               | mma       | either      |
| `MMA FIGHT TEAM - ALL LEVELS`                  | 90      | 27 Jul | 27 Nov | 75               | mma       | either      |
| `Muay Thai`                                    | 58      | 1 Jan  | 31 Jan | 90               | muay thai | either      |
| `Muay Thai - All Levels`                       | 568     | 2 Feb  | 30 Dec | 90               | muay thai | either      |
| `Muay Thai - Beginners`                        | 237     | 2 Feb  | 30 Dec | 75               | muay thai | either      |
| `Open Mat - Grappling - Gi & No Gi`            | 6       | 16 May | 20 Jun | 60 x4, 120 x2    | open mat  | either      |
| `Open Mat - Grappling & Striking - Gi & No-Gi` | 27      | 27 Jun | 26 Dec | 120              | open mat  | either      |
| `Open Mat - Striking Session`                  | 4       | 16 May | 6 Jun  | 60               | open mat  | either      |
| `Wrestling - All Levels`                       | 1       | 30 Nov | 30 Nov | 60               | wrestling | either      |

`Brazilian Jiu-Jitsu - Open Mat ` has a space at the end. The copy keeps it, as the gym wrote it.

### Kids and juniors: 8 titles, 346 classes

| Title                                                 | Classes | First | Last   | Minutes | Style     | Gi or no-gi |
| ----------------------------------------------------- | ------- | ----- | ------ | ------- | --------- | ----------- |
| `Brazilian Jiu-Jitsu - GI (Age 8-16 Years)`           | 48      | 3 Feb | 29 Dec | 60      | jiu-jitsu | gi          |
| `Brazilian Jiu-Jitsu - Juniors - Gi`                  | 31      | 1 Jan | 31 Jan | 60      | jiu-jitsu | gi          |
| `Brazilian Jiu-Jitsu - Juniors - Gi - Age 8-16 Years` | 47      | 7 Feb | 26 Dec | 60      | jiu-jitsu | gi          |
| `Brazilian Jiu-Jitsu Juniors - Gi`                    | 47      | 5 Feb | 24 Dec | 60      | jiu-jitsu | gi          |
| `Muay Thai Juniors`                                   | 70      | 1 Jan | 29 Dec | 60      | muay thai | either      |
| `Muay Thai Juniors - Age 8-16 Years`                  | 47      | 7 Feb | 26 Dec | 60      | muay thai | either      |
| `Muay Thai Juniors (Age 8-16 Years)`                  | 47      | 5 Feb | 24 Dec | 60      | muay thai | either      |
| `Muay Thai Kids`                                      | 9       | 3 Jan | 31 Jan | 60      | muay thai | either      |

`adultClasses` removes exactly these eight titles and no adult class. The title alone is enough to spot them, which matters because an export has no `type`. With the filter on, an export from a junior member would match nothing.

### Titles that differ only in spelling or spacing

- `Brazilian Jiu-Jitsu - Gi`, `Brazilian Jiu-Jitsu - GI`
- `Brazilian Jiu-Jitsu - NoGi - All Levels`, `- No Gi - All Levels`, `- NoGI - All Levels`, `- No Gi -All Levels`
- `Brazilian Jiu-Jitsu - Juniors - Gi`, `Brazilian Jiu-Jitsu Juniors - Gi`
- `Muay Thai Juniors (Age 8-16 Years)`, `Muay Thai Juniors - Age 8-16 Years`

The normalising rule joins each group. On five December days two of the no-gi spellings ran on the same day, at 8:30 and 19:00.

### Titles and their `type`

- **Wrong type:** all 65 `Brazilian Jiu-Jitsu - No Gi - Fundamentals` classes have the type `Brazilian Jiu-Jitsu - Gi`. They replaced a gi class in the same Tuesday and Thursday slot on 19 May. The type was probably left over from it. That is unconfirmed.
- **Loose type:** 47 `Gi & NoGi - All Levels` classes have an open mat type. The code calls them jiu-jitsu, from the title.
- **Loose type:** 6 `Open Mat - Grappling` classes have a "Grappling & Striking" type, and 4 `Open Mat - Striking Session` classes have a "Sparring Session" type.

Keep the title first and the type second, as `art` does now. Never read gi or no-gi from the type.

## Lengths, times and days

- **Lengths:** 90 minutes (1,230), 60 (739), 75 (327), 120 (29). None are zero or negative, and none cross midnight.
- **Same name, different length:** 82 of the 416 same-day groups. A wrong pick there changes the hours.
- **Starts:** from 7:15 to 19:00, all on normal quarter or half hours.
- **Overlaps:** none with the same name. Different classes do overlap. In December, MMA (18:00 to 19:00) overlaps Muay Thai (18:30 to 20:00). A member checked in to both would get 30 minutes counted twice.
- **Afternoon or evening:** `partOfDay` calls 16:00 the evening. 186 adult classes start between 16:00 and 16:59. This is a choice to confirm, not an error.
- **Days with no classes:** 50. They are the 48 Sundays from 1 Feb, plus Friday 25 Dec and Thursday 31 Dec.
- **Other public holidays:** 1 Jan and 13 to 15 April show a full normal day. The calendar shows what was planned. Whether those classes ran is unconfirmed.
- **`zone`:** empty on 468 classes. It appears to be the room or location, and its name is unconfirmed. Do not rely on it.

## When the week changes

| From   | Classes a week (adult) | What changed                                                                                                                                                                                                                                                                |
| ------ | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Jan  | 42 (28)                | Classes on all seven days                                                                                                                                                                                                                                                   |
| 1 Feb  | 42 (36)                | Sunday classes end. Nearly every class is renamed or moved. Levels appear in titles. Kids classes drop from 14 to 6 a week                                                                                                                                                  |
| 15 May | 44 (38)                | Saturday open mats begin, 12:00 and 13:00. For that Friday only, MMA replaces the 18:30 gi class                                                                                                                                                                            |
| 19 May | 44 (38)                | Tuesday and Thursday 17:00 fundamentals go from gi to no-gi                                                                                                                                                                                                                 |
| 13 Jun | 43 (37)                | The two open mats become one of two hours. It is renamed on 27 Jun                                                                                                                                                                                                          |
| 27 Jul | 48 (42)                | MMA fight team begins, weekdays at 16:00. Five other slots swap gi, no-gi or MMA                                                                                                                                                                                            |
| 30 Nov | 48 (42)                | Fight team and `MMA` end. `MMA - ALL LEVELS` begins, weekdays at 18:00. Evening jiu-jitsu moves to 19:00 and drops to 60 minutes. Saturday afternoon moves from 16:30 to 15:30, with no-gi in place of MMA. Thursday 8:30 goes from MMA to gi, Friday 8:30 from gi to no-gi |
| 7 Dec  | 48 (42)                | Monday 19:00 is gi after one week of wrestling. Tuesday 19:00 goes from gi to no-gi                                                                                                                                                                                         |

Weeks that look unusual, starting on Monday:

- **29 Dec 2025:** 23 classes, because the copy starts on 1 Jan.
- **26 Jan:** 38 classes, the first week with no Sunday.
- **21 Dec:** 41 classes, nothing on 25 Dec.
- **28 Dec:** 24 classes, Monday to Wednesday only.

`data-sources.md` does not list the May, June and 7 Dec changes. Its weeks start on Sunday.

## How this was done

- The public page gave an anonymous token and needed no login. I sent the page's own `GetPublicCalendarItems` query, one week at a time, 53 requests with a pause between them.
- Every class came back once, with its own id. Times were kept as they are, in Bangkok time.
- The new file has the same fields and row order as the 2026 part of the old copy. It holds no tokens, class ids or personal data. The only ids are the location codes in `zone`, which the old copy has too.
- `tools/persona.mjs` reads the new file since 29 Dec. The old copy was then removed.

## Unconfirmed

- Whether every listed class ran. The calendar has no "cancelled" mark that I could see.
- Whether 28 to 30 Dec will stay as listed. Those days had not happened yet. The project owner says the timetable is final.
- Whether an export keeps the class name from the day of the check-in or shows today's name. This matters if the gym ever renames past classes.
- How early or late members usually check in.
