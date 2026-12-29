# Data sources: PushPress CSV and the public calendar

Probed 25 Dec 2026. Exploration notes, not a spec.

## Verdict

The CSV alone is not enough, but the CSV plus the public calendar is. Every row of the one real export we checked found its scheduled class, which gives us real start and end times. Nothing from that export is kept in this project.

**Rule (25 Dec 2026): insights use class start and end times only.** Check-in time is never shown or turned into an insight. Its date finds the day, and its time only separates two classes with the same name on one day.

## The CSV export

Columns: `id, name, checkin_datetime, class, class_datetime, penalty_checkin, source`

| Column             | Usable?             | Notes                                                                                                                                                                            |
| ------------------ | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `checkin_datetime` | Yes                 | Bangkok local time, minute precision, `YYYY-MM-DD h:mm AM/PM`                                                                                                                    |
| `class`            | Yes, after cleaning | Free-text title, spelled as in the timetable that day. Spelling drifts: see [timetable-2026.md](timetable-2026.md)                                                               |
| `class_datetime`   | **No**              | Every row holds the same moment, which is almost certainly the export time in UTC. If another export has real values here, use them for start times and stop using check-in time |
| `penalty_checkin`  | Empty so far        | Meaning unconfirmed                                                                                                                                                              |
| `source`           | Barely              | `staff_app_ios` or `member_app_iOS`                                                                                                                                              |
| `name`             | Personal data       | Never needs to leave the device                                                                                                                                                  |

Members can export this themselves from the PushPress Members app: Profile, then Attendance, then the export or share arrow (top right or bottom right, depending on the version), then a date range and an email address. The report arrives by email. Source: steps supplied by the project owner on 25 Dec 2026; PushPress's [member app overview](https://help.pushpress.com/en/articles/3281785-member-app-overview) and [member app FAQ](https://pushpress.com/member-app-faq) describe the same flow.

Unknown: what a second member's export looks like, whether an export can contain several members, and whether the emailed report is always a CSV with these columns.

## The public calendar

- Page: https://innov8mma.pushpress.com/landing/calendar
- It calls `POST https://api.pushpress.com/v2/graph/graphql`, operation `GetPublicCalendarItems`, with `startDate`, `endDate`, `clientUuid`, `isPublicOnly: true`.
- Auth is an anonymous token that the page hands to every visitor and that expires after 24 hours.
- Times are Bangkok local time but carry a `Z` suffix. Do not convert them from UTC.
- Coach fields are empty on all 2,912 items, so "your most-trained-with coach" is not possible from public data.
- The API is undocumented. It can change without notice.

History goes back to 8 Sep 2025. Nothing is returned before that.

| From week of | Classes a week | What changed                                                   |
| ------------ | -------------- | -------------------------------------------------------------- |
| 7 Sep 2025   | 8              | First published classes                                        |
| 19 Oct 2025  | 42             | Full timetable starts                                          |
| 1 Feb 2026   | 42             | Titles gain levels (`All Levels`, `Beginners`, `Fundamentals`) |
| 26 Jul 2026  | 48             | MMA fight team classes added                                   |
| 29 Nov 2026  | 48             | `MMA` and `MMA FIGHT TEAM` end, `MMA - ALL LEVELS` begins      |
| 27 Dec 2026  | 24             | Holiday week                                                   |

The first download had 2,912 classes, from 8 Sep 2025 to 16 Jan 2027. Only its 2026 part was kept: `data/timetable-2026.json`, 2,325 classes. It has titles, types, times and zones, and no personal data.

## Matching rule that worked

1. Normalise the title: lower case, `no gi` and `no-gi` to `nogi`, strip punctuation.
2. Take classes on the same day with the same normalised title.
3. If there are several, pick the one whose start is closest to the check-in.

Every row of a real export matched on title and day. When two classes that day have the same title, the closest start decides.

### Classes that cannot be matched

Decided by the project owner on 27 Dec 2026: the 2026 timetable is final, so the app ships with one copy, `data/timetable-2026.json`, and never guesses from other weeks. See [timetable-2026.md](timetable-2026.md) for the audit.

- **On screen:** nothing. No message and no gap.
- **In the numbers:** the class still counts, because the member went. It stays out of the hours and the time of day.
- **Behind the scenes:** the app sends an event with the class name and its date, so the cause can be found. No personal data.

A match is doubtful when the check-in is more than 30 minutes from the start of the chosen class. The app keeps the closest class and sends the same event. The 30 minutes is a judgement, not a measured limit.

Each class can be used once per member. A second check-in for the same class and day takes the next closest one, or counts as unmatched.

## Facts from an invented member

Tawan, in `data/personas/gi-after-work/`, 6 Jan to 23 Dec 2026.

- 85 sessions on 85 days, 117 hours. Hours assume that the member stayed for the whole class.
- Start times: 17:00 x16, 18:30 x64, 19:00 x5. All in the evening.
- Weekdays: Mon 36, Fri 19, Wed 12, Thu 10, Tue 8.
- Styles: jiu-jitsu 84 (54 gi, 30 no-gi) and Muay Thai 1.
- Streak: 8 weeks. They trained in 43 of the 51 weeks.
- Peak: March, with 15 sessions.

## Limits

- We only ever see one member's file. No percentiles or "top 5% of the gym" unless the gym supplies aggregates.
- A file can start in the middle of the year. We cannot tell from the CSV whether its first class was the member's first class ever.
