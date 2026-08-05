# FitHer

A fitness tracking app for women: pick a goal, get a beginner routine, log workouts, and see your progress over time. It also has an optional feature most fitness apps don't: it can adjust the day's suggested routine based on where you are in your menstrual cycle.

## Why I built this

This started as a v1 scope exercise — ship a small, complete product rather than a partial big one. Everything here runs client-side with no backend: goals, routines, logged workouts, and cycle data all live in the browser's `localStorage`. That constraint forced some real design decisions (see [Design & architecture notes](#design--architecture-notes) below) instead of just reaching for a database by default.

It's also a chance to build a real domain model from scratch — the cycle-phase estimation isn't a canned library, it's a small piece of applied physiology (see below) implemented and tested against hand-computed expected values.

## Features

- **Goal picker** — strength, endurance, or balanced, each with a beginner routine.
- **Workout logging** — sets/reps/weight for strength moves, rounds/duration for cardio, with a live estimated-calorie preview.
- **Progress tracking** — current streak, distinct days trained this week, and a 14-day activity chart.
- **Cycle tracking (optional)** — enter your last period's start date and typical cycle length, and the app estimates today's phase (menstrual, follicular, ovulatory, luteal), shows a short note about typical energy levels, and adjusts the day's routine intensity to match. Fully skippable and can be turned off at any time.
- **Export/import** — download all your data as a JSON file, or restore from one. The only backup mechanism right now, since there's no account system (see [Known limitations](#known-limitations)).

## How the cycle phase model works

The model is intentionally simple, built on one assumption: the luteal phase (the days between ovulation and the next period) is relatively consistent in length — about 14 days — regardless of how long someone's overall cycle is. The phase that actually varies between people is the follicular phase, the days between the period ending and ovulation.

Given a start date and a typical cycle length, the app estimates:

- **Menstrual**: days 1–5
- **Ovulatory**: a 3-day window centered on `cycleLength - 14` (ovulation, estimated backward from the *next* expected period, not forward from a fixed "day 14")
- **Follicular**: everything between the end of menstrual and the start of the ovulatory window
- **Luteal**: everything after the ovulatory window through the end of the cycle

The math is in [js/cycle.js](js/cycle.js), specifically `getCyclePhase()`.

**What it assumes, and where it breaks down:** the app projects forward from a single entered date using the typical cycle length — it doesn't track actual subsequent periods, so it can't adapt if a cycle runs long or short. It's an average, not a personalized prediction, and it's not trying to be a fertility or medical tool. That's stated explicitly in the app itself, not just here.

## Known limitations

- **Single-browser storage.** Everything lives in that one browser's `localStorage`. Clear your browser data or switch devices and it's gone — export/import is the current workaround, but it's manual. A real backend with accounts (see [IDEAS.md](IDEAS.md)) is the actual fix, deliberately deferred so the storage layer wouldn't have to be redesigned mid-build.
- **Calories are estimated, not measured.** The formula is `MET × body weight × time`, where time is a rough guess (~45 seconds of work-plus-rest per set for strength moves; user-entered duration for timed ones). It's a reasonable approximation, not a substitute for a heart-rate-based estimate. Every calorie figure in the UI is labeled "estimated" for this reason.
- **The cycle model is a generalized average**, not personalized or medically validated. It doesn't account for irregular cycles, doesn't learn from actual logged data over time, and isn't medical advice — the app says so directly wherever the phase is shown.
- **No exercise substitution beyond phase-based swaps.** If a suggested exercise doesn't work for someone (injury, equipment, preference), there's no way to swap it out yet.

## Design & architecture notes

- **No framework, no build step.** Three HTML pages (`index.html`, `log.html`, `progress.html`), plain CSS, plain JS loaded via `<script>` tags. The app doesn't need component state management or a virtual DOM at this size, and skipping the build tooling means it runs anywhere, instantly, with nothing to install.
- **`storage.js` is the only file that touches `localStorage`.** Every other file goes through its methods (`getGoal`, `addWorkout`, `getCycleSetup`, etc.). This was deliberate: swapping in a real backend later means rewriting one file's internals, not hunting down `localStorage` calls scattered across the app.
- **One shared exercise/routine data model** (`routines.js`) backs the suggested routine, the logging form, and the cycle-based adjustments. Exercises are defined once (name, MET value, log type, impact level) and everything else — routine suggestions, phase-adjusted substitutions, logged-entry formatting — reads from that single source instead of three separate lists that could drift out of sync.
- **The activity chart is hand-rolled SVG**, not a charting library. It keeps the app dependency-free and fully functional offline, which mattered more here than the chart being fancy.
- **The cycle-adjustment logic swaps exercises, not just numbers**, for high-impact moves during low-energy phases (e.g., Jumping Jacks → Standing March) rather than only scaling reps down — scaling alone doesn't make a high-impact move gentle.

## Project structure

```
hot girl gym/
├── index.html          — home: goal picker, suggested routine, cycle tracking setup
├── log.html             — workout logging form
├── progress.html         — streak, weekly stats, activity chart, backup
├── IDEAS.md               — planned features, not yet built
├── css/
│   └── style.css          — pink theme, mobile-responsive
├── js/
│   ├── storage.js          — all localStorage read/write, single source of truth
│   ├── routines.js          — exercise catalog, routine data, shared formatting helpers
│   ├── cycle.js             — cycle phase estimation + routine adjustment logic
│   ├── app.js                — home page logic
│   ├── log.js                 — logging page logic
│   ├── progress.js             — streak/week/chart logic
│   └── backup.js                — export/import
└── scripts/
    └── serve.ps1                — local static file server (see below)
```

## Data model

A logged workout entry:

```json
{
  "id": "1785898807845",
  "date": "2026-08-05",
  "exerciseId": "squats",
  "logType": "reps",
  "sets": 3,
  "reps": 10,
  "weightKg": null,
  "calories": 12
}
```

A cycle setup:

```json
{ "lastPeriodStart": "2026-07-20", "cycleLength": 28 }
```

## Running locally

This is a static site — any local file server works. This machine didn't have Node or Python installed, so [scripts/serve.ps1](scripts/serve.ps1) is a minimal PowerShell static server:

```bash
powershell -ExecutionPolicy Bypass -File "scripts/serve.ps1"
```

Then open `http://localhost:8080`. If you have Node or Python, `npx serve` or `python -m http.server` work just as well — there's nothing Windows- or PowerShell-specific about the app itself.

## What's next

See [IDEAS.md](IDEAS.md) for the full list. In short: a "week plan" mode that tracks a specific chosen routine instead of open logging, exercise-swap suggestions, per-exercise form-cue info, a real visual design pass (the app is functional but not yet designed), and — the big one — a backend with accounts so data syncs across devices instead of living in one browser.
