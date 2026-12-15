# redux-example

[![CI](https://github.com/XYIAN/redux-example/actions/workflows/ci.yml/badge.svg)](https://github.com/XYIAN/redux-example/actions/workflows/ci.yml)

A small habit tracker that serves as a compact reference for building a React 19 app with Redux Toolkit, typed React Redux hooks and MUI. It is deliberately small, so the patterns are easy to read end to end.

## Features

- Add habits with a name and a daily or weekly frequency
- Mark a habit complete for today, or undo it
- See the current streak: consecutive days for daily habits, consecutive ISO weeks (Monday to Sunday) for weekly habits
- Delete habits
- Habits are saved to `localStorage` and restored on reload
- Light and dark mode follow the operating system setting

## Architecture

```
src/
  app/
    store.ts          makeStore() factory, RootState / AppDispatch types
    hooks.ts          typed useAppDispatch / useAppSelector
    persistence.ts    load and save habits in localStorage
  features/habits/
    habitsSlice.ts    state shape, reducers and actions
    selectors.ts      memoized derived data
    streak.ts         pure streak calculation
    dates.ts          local calendar date keys
    useToday.ts       current date as a React hook
    AddHabitForm.tsx
    HabitList.tsx
  test/               test setup and renderWithProviders helper
```

- **Store factory.** `makeStore()` builds a new store each time it is called. `main.tsx` creates the single app store; tests create a fresh store per case, so state never leaks between them. Types are inferred from the store (`RootState`, `AppDispatch`) rather than written by hand.
- **Slice with prepare callbacks.** `addHabit` generates the id (`nanoid`) and `createdAt` timestamp in its `prepare` callback. Reducers only apply the payload, so they stay pure and deterministic, which is what Redux expects and what makes them easy to test.
- **Dates as local day keys.** Completions are stored as `YYYY-MM-DD` strings for the user's local calendar day. `toISOString()` would use the UTC day and record late-evening completions on the wrong date. Day and week arithmetic is done on those keys in UTC, so daylight-saving changes cannot shift a streak.
- **Pure streak logic.** `calculateStreak(completedDates, frequency, today)` has no dependencies on React, Redux or the clock. The current day or week is treated as still open: an unchecked habit keeps yesterday's streak until the period actually ends.
- **Memoized selectors.** `selectHabitSummaries(state, today)` uses `createSelector` to derive `completedToday` and `streak` for each habit. The result is recomputed only when the habits or the date change, so the list does not re-render on unrelated updates.
- **Typed hooks.** `useAppDispatch` and `useAppSelector` are created with `useDispatch.withTypes` and `useSelector.withTypes`, so components never annotate state or dispatch types themselves.
- **Persistence.** A listener middleware saves habits whenever that slice changes. On startup the saved data is parsed and validated (versioned payload, shape and date checks); missing, corrupt or unexpected data falls back to an empty list instead of crashing. Write errors such as an exceeded quota are ignored, because the in-memory state is still correct.
- **Rolling date.** `useToday()` uses `useSyncExternalStore` to re-check the date every minute and when the window regains focus, so a tab left open overnight moves to the new day.

## Tech stack

| Area     | Tools                                                                     |
| -------- | ------------------------------------------------------------------------- |
| UI       | React 19.3, MUI 9.6 (Material UI, Emotion)                                |
| State    | Redux Toolkit 2.16, React Redux 9.3                                       |
| Language | TypeScript 6.0                                                            |
| Build    | Vite 8.4, @vitejs/plugin-react 6.3                                        |
| Testing  | Vitest 5.1, Testing Library (React, user-event, jest-dom), jsdom 31       |
| Quality  | ESLint 10 with typescript-eslint, react-hooks and react-refresh, Prettier |

TypeScript stays on 6.0 because typescript-eslint 8 does not support TypeScript 7 yet.

## Getting started

Requires Node.js 22.22.2+, 24.15+ or 26 (see `.nvmrc`).

```sh
nvm use
npm ci
npm run dev
```

Then open the URL Vite prints (http://localhost:5173 by default).

## Scripts

| Script                 | Description                                      |
| ---------------------- | ------------------------------------------------ |
| `npm run dev`          | Start the Vite dev server                        |
| `npm run build`        | Type-check and build for production into `dist/` |
| `npm run preview`      | Serve the production build locally               |
| `npm run lint`         | Run ESLint                                       |
| `npm run typecheck`    | Type-check app, tests and config with `tsc -b`   |
| `npm test`             | Run the test suite once                          |
| `npm run test:watch`   | Run tests in watch mode                          |
| `npm run coverage`     | Run tests with a coverage report and thresholds  |
| `npm run format`       | Format all files with Prettier                   |
| `npm run format:check` | Check formatting without writing                 |

## Testing

Tests live next to the code they cover and run in Vitest with jsdom.

- **Unit tests** cover the reducers and prepare callbacks, the selectors (including memoization), the streak calculation (gaps, duplicates, future dates, weekly periods, year boundaries, daylight-saving changes) and date keys in time zones on both sides of UTC.
- **Persistence tests** cover round-tripping, corrupt JSON, unknown versions, invalid habit data, storage errors and the store only writing when habits actually change.
- **Component tests** render through `renderWithProviders`, which wraps the component in a Redux `Provider` with a fresh store and returns that store plus a `user-event` instance. They interact the way a user would, by accessible role and label: adding habits, validating empty names, toggling completion and deleting.

`npm run coverage` enforces minimum thresholds (90% lines, statements and functions, 85% branches) and writes an HTML report to `coverage/`.

## Continuous integration

GitHub Actions runs on every push to `main` and on pull requests: `npm ci`, lint, format check, type check, tests with coverage, and a production build on the Node version in `.nvmrc`, plus tests and build on Node 22 and 24. Dependabot opens weekly, grouped updates for npm packages and GitHub Actions.
