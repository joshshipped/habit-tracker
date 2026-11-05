# Product: Training Arc (`habit-tracker`)

Part of the @josh.shipped channel, November 2026 arc. The visual system comes from the root
`DESIGN.md` and is referenced here, never copied. The animation stack is based on
`../reports/Animation Stack Habit Tracker.md`.

The product itself is built seriously, with no jokes in the UI. Humor belongs to the
presentation (hooks, voiceover, framing) and is aimed at Joshua or at a convention, never at
the viewer.

## Users

One person who wants to keep a handful of habits without feeling guilty when life gets in
the way. The first user is Joshua himself, from day 1 (mid-October 2026), on his Android
phone. He opens it once or twice a day for a few seconds, usually tired and often late at
night, to tap, see that he is on course, and close it again.

## Product purpose

The app shows whether you are on course with each habit.

- Every habit allows up to 2 days off in a row. Within that window you are on course.
- A longer break is stated plainly ("3 days off, you planned up to 2"). Nothing turns red,
  nothing resets and no progress is lost, because missed days are normal. The
  application-tracker treats silence the same way. The app neither punishes nor sugarcoats.
- The main number is consistency ("23 of 30 days"). There are no streaks.
- Over time the month comparison answers "am I getting better?". It compares against your
  own previous months, never against a record, and a weaker month is never shown in red.

Success looks like this: after a missed stretch, Joshua opens the app, sees that one tap
puts him back on course, and taps. With every streak app before, he quietly gave up at
that point.

### An open day is not judged

Until today is checked, it counts neither for nor against you, in the card numbers, the
month comparison and the year view. On day 1 the app therefore shows that nothing has
happened yet, instead of "100% on course".

### Day boundary

A day switches at 04:00 local time, so a chapter read at 1 a.m. still counts for the
evening before.

## Scope

### v0, mid-October 2026 (so real tracking can start)

- Joshua's four habits, hard-coded: Duolingo, Workout, Read a chapter, 15 min of content
  (replaced in v1 by habits you add yourself).
- A today view to check off each habit.
- A week row per habit. Today and yesterday can be toggled (for a forgotten tap last
  night); older days are read-only.
- The current number of days off per habit, stated neutrally.
- localStorage persistence with JSON export and import as a backup.
- Deployed and installable as a PWA on the Android home screen.
- Deliberately plain. Polish happens in public during November.

### v1, November 2026, built in public

- Creating and editing habits, which brings the empty state and day 1.
- A month overview with consistency per habit next to the previous month.
- A heatmap as the year view (365 cells). Year-over-year comparison follows in 2027, when
  there is data for it.
- The finished check-off: a self-drawing SVG check with a spring, Android vibration and an
  optional synthesized sound (off by default).
- The state after a longer break than planned (taste field 2, built in variants).
- The comeback moment (see below).

### Cut from scope

- Reminders and push notifications.
- Sync, accounts or any backend. The app is local-only on a single device.
- XP, levels, badges or any other gamification.
- Light mode.
- Statistics beyond consistency and the month comparison.
- Back-filling older days. Only yesterday can be corrected, so the record matches what
  actually happened.

### Overview decisions (12.10.2026)

Six variants were built. Four stayed as lenses that answer different questions, and two
that only re-arranged the same information were dropped (snapshot in
`archive/2026-10-12-overview-variants/`). There are no layout settings; the app makes the
choice.

- Month, Compare (default): paired bars per habit for this month and last, labelled at each
  bar. The bars count checked days, since that number can grow. Whether you are on course
  is written out: one sentence while every habit is on course, and a line per habit once
  one is not.
- Month, Days: two mini calendars per habit, showing days done, days off within the plan
  and days off beyond it.
- Year, Days (default): twelve month calendars, colored by how many habits were done that
  day.
- Year, Months: one row per habit and one cell per month, colored by the share of checked
  days.
- Dropped: the ledger (same information as the bars), the contribution graph (same as the
  calendar) and the switch between checked and on-course counting, which the bars and the
  sentence made unnecessary.

### Check-off decision (13.10.2026)

Three variants were built: ink, stamp and arc (snapshot and frame strip in
`archive/2026-10-13-check-variants/`). Ink stayed. The orange fill grows from the centre
on a light spring and the tick draws itself, finished after about 290 ms. Pressing the row
shrinks only the checkbox to 90%; the name and numbers stay still. On Android a check-off
vibrates for 10 ms, and undoing one is silent. With reduced motion the state changes at
once.

### Longer break and comeback decision (14.10.2026)

Variants are in `archive/2026-10-14-pause-comeback-variants/`. A longer break than planned
is shown as text only ("5 days off, you planned up to 2"); the invite and gap variants were
dropped. The week row uses the same marks as the month view: a day off within the plan is a
soft fill, a day beyond it an outline.

When a check ends such a break, the status reads "Back on course" and a ripple runs over
the week row: orange outlines lift one after another from today back across the break,
about 0.6 s in total. The break days stay empty. It runs on the week row of the today
view, where the tap happens, instead of on the year calendar as first planned, because the
calendar is not on screen at that moment. With reduced motion there is no wave.

### Habits and empty state decision (14.10.2026)

Habits are added under the list and edited in an edit mode: rename, pause rule (0 to 3
days off in a row) and archive. Archived habits leave the today view and keep their
history in the month and year views; they can be restored. Each habit has its own start
date and is tracked until the day before it was archived. Changing the pause rule applies
to the whole history of that habit. A fresh record starts empty.

The empty state shows a made-up week that explains the rule before there is a real one
(variant rule; quiet and starters are in `archive/2026-10-14-empty-state-variants/`).

### Sound decision (15.10.2026)

The check-off sound is a short, bright tick (about 40 ms), synthesized with Web Audio. It
is off by default and switched on in the footer, which plays it once as a preview. Undoing
a check is silent. When a check ends a longer break than planned, the tick plays twice,
the second time a fifth higher. Pop and wood are in `archive/2026-10-15-sound-variants/`
with rendered WAV files.

### Overview entrance decision (21.10.2026)

When the month view opens, each bar grows from the left, one habit after another, and its
percentage counts up with it (about 0.6 s). When the year view opens, the calendar days
appear from today backwards, the newest first (about 0.85 s). Both are CSS animations;
under reduced motion everything is there at once. The fade, grow-only and months variants
are in `archive/2026-10-21-overview-entrance-variants/`.

### Year calendar detail decision (21.10.2026)

The year calendar showed a day's count only by the strength of the orange: 3 of 4 and 4 of 4
sit at 1.6:1 contrast, and the exact count was in a hover title that phones don't have. The
shade stays. Tapping a day now writes it out in a line under the calendar ("Wednesday 9
September · 3 of 4 habits") and rings the cell. At a glance the calendar still reads by
color strength alone; the exact count no longer does. The dot, size and marks variants are
in `archive/2026-10-21-calendar-cue-variants/`.

## Taste fields

These are where the quality is decided. Every visible decision in them is built in 2 or 3
variants before it is fixed, and the variants are kept as before/after footage.

1. Check-off: timing, feedback and feel of the daily tap. It stays short and quiet
   (under 300 ms) and is never the big effect.
2. Missed days and longer breaks: how the app reacts without punishing or lying.
3. Overview: month comparison and heatmap, their density and sparing use of color.
4. Empty state and day 1: what the app feels like before any data exists.

## Demo moment

The comeback. After a longer break than planned, the first check-off resets nothing.
The status changes to "Back on course" and a ripple runs over the week row from today's
cell back across the break. This is the point where streak apps break.

Supporting shots: the October vs. November month comparison with Joshua's real numbers,
and the check-off on Android with vibration.

## Honesty rules for footage

- Joshua tracks from day 1 himself. The material is his real data and his real missed days,
  and none of it is invented.
- Staged or slowed interactions in Reels are labelled as such (see root `VIDEO.md`).
