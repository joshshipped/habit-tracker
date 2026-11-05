# Training Arc (`habit-tracker`)

Built in public for [@josh.shipped](https://instagram.com/josh.shipped), where I build
things in public, bugs, fixes and all. This is the November 2026 arc.

A habit tracker that allows up to 2 days off in a row per habit. A longer break is stated
plainly and never shown in red, and nothing resets. The main number is consistency, and
there are no streaks.

`PRODUCT.md` has the definition and scope. The animation-stack research is in
`../reports/Animation Stack Habit Tracker.md`.

## Status

Habits you add, rename, archive and restore yourself, each with its own pause rule (0 to 3
days off in a row) and its own start date. A today view with this week and correction of
yesterday, the check-off animation, the comeback ripple, a month view (Compare and Days), a
year view (Days and Months), JSON backup and an installable PWA. Older backups load as
before.

## Rules in the code

- A day switches at 04:00 local time (`src/lib/date.ts`).
- Days off and consistency are derived from the list of checked days. Nothing like
  "streak" or "missed" is stored (`src/lib/derive.ts`, `src/lib/stats.ts`).
- Only today and yesterday can be toggled, so the record matches what actually happened.
- Today is not counted until it is checked.

## Stack

React 19, TypeScript, Vite, Tailwind CSS v4, Motion v14 (`motion`, formerly Framer Motion),
`vite-plugin-pwa`, and self-hosted Playfair Display and DM Sans. State is a `useReducer`;
persistence is one versioned localStorage entry (`trainingarc.v1`). There is no backend
and no router.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run check    # date, pause, toggle and month rules
npm run build    # typecheck + production build (incl. service worker)
```

## Demo data (dev only)

In `npm run dev` the footer has a dashed dev row. Demo data switches to about 4.5 months of
made-up history (`src/lib/demo.ts`), and Regenerate creates a new one. It is stored under
its own key (`trainingarc.demo.v1`), marked in the UI and left out of production builds.
It is there to build the month and year views and is never used as footage of Joshua's
real record.

## Backup

Data lives only in the browser it was entered in, and only under that exact address
(`http://localhost:5173`). If another project already uses port 5173, Vite moves to 5174,
and the app there starts with empty storage. Export a backup regularly; Import restores the
JSON file.
