# OpenTrivia — Interactive Learning Dashboard

A minimalist, frontend-only trivia dashboard built with React and Vite. Questions are fetched live from the [Open Trivia Database](https://opentdb.com/); completed quizzes are stored in the browser. There is no backend, no database, and no build-time API key.

- **Design:** "Ink & Ledger" — deep navy ink on warm paper, one brass brand accent, borders instead of shadows, restrained motion. See [`docs/DESIGN.md`](docs/DESIGN.md).
- **Architecture:** one reducer-driven context, a deadline-based timer hook, a small OpenTDB wrapper, and `localStorage` persistence. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## Table of contents

1. [Feature overview](#feature-overview)
2. [Requirements](#requirements)
3. [Quick start](#quick-start)
4. [npm scripts](#npm-scripts)
5. [Technology stack](#technology-stack)
6. [Project structure](#project-structure)
7. [Routes](#routes)
8. [Architecture at a glance](#architecture-at-a-glance)
9. [Quiz lifecycle](#quiz-lifecycle)
10. [Core module reference](#core-module-reference)
11. [OpenTDB integration](#opentdb-integration)
12. [Data persistence](#data-persistence)
13. [Theming](#theming)
14. [Accessibility](#accessibility)
15. [Testing and verification](#testing-and-verification)
16. [Deployment](#deployment)
17. [Troubleshooting](#troubleshooting)
18. [Known limitations](#known-limitations)
19. [Extension guide](#extension-guide)
20. [Documentation index](#documentation-index)

---

## Feature overview

| Area | Behaviour |
| --- | --- |
| Dashboard | All-time stats (quizzes completed, questions played, average score, best score) plus the four most recent results |
| Quiz setup | Category, difficulty, question type, question count (5/10/15/20) and time per question (10/15/20/30 s), with a live summary of the selection |
| Active quiz | One question at a time, per-question countdown, shuffled answers, HTML entity decoding, locked answers, instant correctness feedback, auto-advance on timeout |
| Results | Accuracy headline, segmented per-question score strip, correct/incorrect/unanswered/time stats, full answer review, retake / new quiz / back to dashboard |
| History | Newest-first list of completed quizzes, responsive table on desktop and stacked rows with accuracy bars on mobile, clear-all with confirmation |
| Keyboard | `A`–`D` or `1`–`4` answer the current question; `Tab`/`Shift+Tab` are trapped inside dialogs; `Esc` cancels a dialog |
| Resilience | Every OpenTDB error code is mapped to a readable inline message; a failed load can be retried without leaving the page |

## Requirements

- **Node.js** `^20.19.0 || >=22.12.0` (the range Vite 8 requires)
- **npm** (ships with Node)

## Quick start

```bash
npm install       # install dependencies
npm run dev       # start the dev server on http://localhost:5173/
```

Other useful commands:

```bash
npm run build     # production bundle in dist/
npm run preview   # serve the production bundle locally
npm run check     # utility self-check (node scripts/selfcheck.mjs)
```

No environment variables, API keys, or `.env` files are required. The only network dependency is the public OpenTDB API.

## npm scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite dev server with hot module replacement and React Fast Refresh |
| `npm run build` | Builds the production bundle into `dist/` (HTML + hashed JS/CSS assets) |
| `npm run preview` | Serves the built `dist/` locally to verify the production output |
| `npm run check` | Runs `scripts/selfcheck.mjs`, an assertion-based check of the pure utilities |

## Technology stack

| Package | Version | Role |
| --- | --- | --- |
| `react`, `react-dom` | 19.3 | UI runtime, hooks, portals |
| `react-router-dom` | 7.18 | Client-side routing (`Routes`, `Route`, `Outlet`, `Navigate`) |
| `tailwindcss` + `@tailwindcss/vite` | 4.3 | Utility CSS with CSS-first `@theme` tokens |
| `vite` + `@vitejs/plugin-react` | 8.4 / 6.3 | Dev server and production build |
| `lucide-react` | 1.91 | Icon set |

Deliberately **not** used: TypeScript, Next.js, Redux/Zustand, a backend, a database, or any UI/animation library. Motion is CSS-only and state-driven.

## Project structure

```
.
├── index.html                  # Document shell, font links, favicon, theme-color
├── vite.config.js              # React + Tailwind Vite plugins
├── package.json
├── public/
│   └── favicon.svg             # Brass brand mark (added after the browser 404)
├── scripts/
│   └── selfcheck.mjs           # Assertion-based checks for src/utils
├── docs/
│   ├── ARCHITECTURE.md         # Module map, data flow, state machine, extension recipes
│   └── DESIGN.md               # Palette, typography, spacing, motion, component states
└── src/
    ├── main.jsx                # React root: StrictMode > BrowserRouter > QuizProvider > App
    ├── App.jsx                 # Route table
    ├── index.css               # Tailwind import, @theme tokens, base layer, keyframes
    ├── contexts/
    │   └── QuizContext.jsx     # Quiz reducer + history persistence (the single source of truth)
    ├── hooks/
    │   ├── useQuiz.js          # Context accessor with a guard error
    │   ├── useTimer.js         # Deadline-based countdown with pause/resume
    │   └── useLocalStorage.js  # JSON-backed localStorage state
    ├── services/
    │   └── triviaApi.js        # OpenTDB client, error mapping, session category cache
    ├── utils/
    │   ├── quizHelpers.js      # Normalisation, labels, formatting, history stats, ids
    │   ├── decodeHtml.js       # HTML entity decoding via a detached <textarea>
    │   ├── shuffleArray.js     # Fisher–Yates shuffle
    │   └── cx.js               # Conditional className joiner
    ├── components/
    │   ├── common/index.jsx    # Button, Spinner, ErrorMessage, EmptyState, ConfirmationModal
    │   ├── layout/             # Layout.jsx (shell) and Header.jsx (navigation)
    │   ├── dashboard/          # RecentActivity.jsx
    │   ├── quiz/               # QuizConfiguration, QuizTimer, QuizProgress, QuestionCard, AnswerOption
    │   └── results/            # ResultSummary, AnswerReview, ResultActions
    └── pages/
        ├── Dashboard.jsx
        ├── QuizSetup.jsx
        ├── QuizPage.jsx
        ├── Results.jsx
        └── QuizHistory.jsx
```

## Routes

All routes live under a single layout route (`<Route element={<Layout />}>` without a path segment), so the header, main column and footer are shared and the child route renders through `<Outlet>`.

| Route | Page | Notes |
| --- | --- | --- |
| `/` | `Dashboard` | Index route of the layout |
| `/setup` | `QuizSetup` | Resets any in-flight quiz on entry (`resetQuiz()` in an effect) |
| `/quiz` | `QuizPage` | Redirects to `/setup` unless the quiz is `active`; redirects to `/results` when finished |
| `/results` | `Results` | Snapshots the finished quiz on mount so a retake cannot mutate the displayed result; redirects to `/` if no result exists |
| `/history` | `QuizHistory` | Reads the persisted history from context |
| `*` | — | Catch-all redirect to `/` |

`<Navigate to="…" replace />` performs the redirects, so the browser history does not accumulate unusable entries.

## Architecture at a glance

```
User action
    │
    ▼
Page component ──► useQuiz() ──► QuizContext (useReducer)
    │                                   │
    │                                   ├──► startQuiz() ──► services/triviaApi.js ──► OpenTDB
    │                                   │                        │
    │                                   │                        └── normalise + decode + shuffle
    │                                   │
    │                                   ├──► submitAnswer() / nextQuestion() / resetQuiz()
    │                                   │
    │                                   └──► useLocalStorage('opentrivia:history')
    │
    ▼
Re-render from context value
```

Three rules keep the app small:

1. **One state owner.** Quiz lifecycle and history live in `QuizContext`; pages are pure consumers through `useQuiz()`.
2. **Pure logic is testable.** Everything in `src/utils` is side-effect free and covered by `scripts/selfcheck.mjs`.
3. **Effects stay local.** Page-level effects own transient UI concerns (timer wiring, keyboard shortcuts, `beforeunload` guard, scroll reset).

## Quiz lifecycle

`src/contexts/QuizContext.jsx` drives a single reducer:

```
        startQuiz()                 fetch ok
idle ─────────────► loading ─────────────────► active ──NEXT on last question──► finished
  ▲                   │                        │  ▲                             │
  │                   │ fetch fails            │  │ NEXT (next question)          │ persist result
  │                   ▼                        │  └─────────────────────────────┘
  └──── RESET ────── error                     │ expiry → submitAnswer(null) → NEXT
                                                ▼
                                          answered / locked
```

| Action | Effect | Guard |
| --- | --- | --- |
| `START` | `status: 'loading'`, stores the config, clears the error | — |
| `LOADED` | `status: 'active'`, stores questions, resets index/answers/result | — |
| `FAILED` | `status: 'error'`, stores a readable message | — |
| `ANSWER` | Records `{ selectedIndex, isCorrect, timeSpent }` for the current index | Only when `active` and the current question is not yet answered |
| `NEXT` | Advances the index, or finishes the quiz on the last question | Only when `active` **and** the current question has an answer |
| `RESET` | Returns to the initial state | — |

Finishing computes `correct`, `incorrect`, `unanswered`, `accuracy` (rounded percentage of total questions) and `timeTaken` (sum of per-question time spent), then a `useEffect` persists the result exactly once — the effect checks `result.id` against the stored list, so a re-render or React StrictMode double-invoke cannot duplicate an entry.

## Core module reference

### `QuizContext` (`src/contexts/QuizContext.jsx`)

Value exposed to consumers:

| Field | Type | Description |
| --- | --- | --- |
| `status` | `'idle' \| 'loading' \| 'active' \| 'finished' \| 'error'` | Current lifecycle state |
| `config` | object \| `null` | The configuration the active quiz was started with (including `categoryName`) |
| `questions` | array | Normalised questions for the current quiz |
| `currentIndex` | number | Zero-based index of the active question |
| `answers` | array | Answer records, indexed like `questions` |
| `currentQuestion` / `currentAnswer` | object \| `null` | Convenience accessors for the active index |
| `isLastQuestion` | boolean | `currentIndex === questions.length - 1` |
| `result` | object \| `null` | The finished result (also the persisted history shape) |
| `error` | string \| `null` | Human-readable error for the `error` status |
| `history` | array | Persisted results, newest first, capped at 50 |
| `startQuiz(config)` | async fn | Resolves `{ ok: true }` or `{ ok: false, error }` |
| `submitAnswer(index, timeSpent)` | fn | Records an answer; `null` means "timed out" |
| `nextQuestion()` | fn | Advances or finishes |
| `resetQuiz()` | fn | Clears the in-flight quiz (history is untouched) |
| `clearHistory()` | fn | Empties the stored history |

### `useTimer` (`src/hooks/useTimer.js`)

```js
useTimer({ duration, resetKey, running, onExpire }) // → seconds remaining
```

- Counts from an **absolute deadline** (`Date.now() + remainingMs`), so a throttled or backgrounded tab still expires on time.
- `resetKey` (the question index) resets the countdown to `duration`.
- `running: false` **pauses**: the remaining milliseconds are preserved in a ref and reused on resume, so pausing never grants extra time.
- `onExpire` fires exactly once per question; `expiredRef` guards against duplicate calls.
- The hook is pure client-side code — it owns no quiz state, only the countdown.

### `useLocalStorage` (`src/hooks/useLocalStorage.js`)

A two-value hook (`[value, setValue]`) that lazily reads the key on mount and writes on every change. Reads and writes are wrapped in `try/catch`: if storage is full, blocked, or contains invalid JSON, the app keeps working from memory.

### `triviaApi` (`src/services/triviaApi.js`)

| Export | Behaviour |
| --- | --- |
| `fetchCategories()` | `GET /api_category.php`, cached in a module-level variable for the session |
| `fetchQuestions(config)` | `GET /api.php` with `amount`, optional `category`, `difficulty`, `type`; returns normalised questions |

Network failures, non-2xx responses and malformed JSON are converted into `Error` objects with user-facing messages.

## OpenTDB integration

Base URL: `https://opentdb.com`.

| API code | Meaning | Message shown in the UI |
| --- | --- | --- |
| `0` | Success | — |
| `1` | No questions for the selected filters | "No questions matched those settings. Try another category, difficulty, or question type." |
| `2` | Invalid parameters | "The trivia service rejected those settings. Please adjust them and try again." |
| `3` | Token not found | "Your trivia session was not found. Please try again." |
| `4` | Token exhausted | "You have used every available question for this setup. Try different settings." |
| `5` | Rate limit exceeded | "The trivia service is busy (rate limit). Please wait a few seconds and try again." |

Post-processing applied to every question (`normalizeQuestion` in `src/utils/quizHelpers.js`):

1. **Decode** the question, category, correct answer and incorrect answers (`&`, `"`, `&#039;` …) with `decodeHtml`.
2. **Shuffle** the correct answer together with the incorrect answers using Fisher–Yates, so the correct position changes every round.
3. **Keep** `category`, `difficulty` and `type` for the meta row and the history record.

## Data persistence

- **Key:** `opentrivia:history`
- **Value:** a JSON array of result objects, newest first, capped at 50 entries.

```json
{
  "id": "1de36aaf-ee1f-4f48-9f19-3a7d714f19f7",
  "category": "Geography",
  "difficulty": "easy",
  "type": "boolean",
  "total": 5,
  "correct": 3,
  "incorrect": 2,
  "unanswered": 0,
  "accuracy": 60,
  "timeTaken": 12,
  "date": "2026-12-13T10:15:00.000Z",
  "config": { "amount": 5, "timePerQuestion": 10, "category": "9", "difficulty": "", "type": "boolean", "categoryName": "Geography" }
}
```

Storage is per browser profile and per device. Clearing site data clears the history; there is no sync, no account and no server-side copy.

## Theming

Tailwind CSS v4 is configured **CSS-first**: tokens live in an `@theme` block in `src/index.css` and there is no `tailwind.config.js`. Declaring `--color-*` variables there makes the matching utilities (`bg-primary`, `text-muted`, `border-line`, …) available automatically, and the `@tailwindcss/vite` plugin handles the build.

| Token | Value | Role |
| --- | --- | --- |
| `primary` | `#1D3557` | Actions, links, selection, progress |
| `primary-dark` | `#14263F` | Primary hover |
| `primary-soft` | `#E9EEF4` | Selected nav pill, selected radio, active answer |
| `background` | `#F7F4EE` | Warm paper canvas |
| `surface` | `#FFFFFF` | Cards, header, footer, inputs |
| `ink` | `#1B2430` | Primary text |
| `muted` | `#5E6B78` | Secondary text |
| `line` / `line-strong` | `#E3DED3` / `#D8D2C6` | Borders, dividers, progress tracks |
| `faint` | `#F1EEE7` | Neutral fills (ghost hover, unanswered pill) |
| `accent` | `#A8864F` | Brass brand mark only |
| `success` / `success-ink` / `success-soft` | `#2F7D5B` / `#256B4D` / `#EAF4EF` | Correct answers, success fills and text |
| `error` / `error-dark` / `error-soft` | `#B3261E` / `#8F1D17` / `#FBEDEA` | Incorrect answers, danger actions |

Full rules — typography, spacing, motion, component states — are in [`docs/DESIGN.md`](docs/DESIGN.md).

## Accessibility

- **Keyboard first.** Every control is a real button, link or input; `A`–`D` and `1`–`4` answer the active question, and the shortcut handler ignores key events coming from form fields.
- **Visible focus.** A global `:focus-visible` outline (2 px navy, 2 px offset) applies to everything.
- **Dialogs.** `ConfirmationModal` renders through `createPortal` into `document.body` so the overlay covers the viewport, traps `Tab`/`Shift+Tab` inside the dialog, restores focus to the trigger on close, closes on `Esc` or a backdrop click, and locks body scrolling while open.
- **Announcements.** The timer exposes `role="timer"`, the answer status uses `role="status"`, the progress bar uses `role="progressbar"` with `aria-valuenow`, and the answer group is a labelled `role="group"`.
- **Motion.** All animation is CSS; `prefers-reduced-motion: reduce` collapses durations to ~0 while keeping colour and state feedback.
- **Contrast.** Body and secondary text meet WCAG AA on every surface (primary/white 12.36:1, muted/paper 4.97:1, success-ink/soft 5.68:1, error/soft 5.73:1, ink/brass 4.61:1).
- **Responsive.** Layouts collapse from multi-column to single column, and the history table becomes stacked rows with accuracy bars below the `lg` breakpoint.

## Testing and verification

`npm run check` runs `scripts/selfcheck.mjs`, which asserts the behaviour of the pure utilities: shuffle integrity and non-mutation, question normalisation, label and duration formatting, invalid-date handling, history statistics, accuracy message thresholds and unique id generation.

The UI was verified in a real browser (Chrome DevTools) with this regression checklist:

| Area | Check | Result |
| --- | --- | --- |
| Quiz flow | Start → answer with keyboard → lock → feedback → next → results | Pass |
| Timer | Pause on dialog open, resume with the exact remaining time, expiry auto-submits and advances | Pass |
| Dialog | Focus not stolen by timer ticks, `Tab` trapped, `Esc` cancels, focus restored to trigger, backdrop covers the header | Pass |
| Results | Counts, accuracy, segmented strip and answer review agree with the played answers | Pass |
| History | Exactly one new entry per finished quiz, unique ids, clear-all confirmation | Pass |
| Dashboard | Stats recomputed from the persisted history | Pass |
| Responsive | 1280 px and ~500 px viewports, no horizontal overflow | Pass |
| Reduced motion | Animations disabled, state feedback retained | Pass |
| Console | No errors or warnings (favicon 404 fixed) | Pass |
| Production | `npm run build` output served with `npm run preview` and re-tested | Pass |

The project has no headless test runner; browser-driven verification was used instead. Adding Vitest + Testing Library would be the natural next step (see [Known limitations](#known-limitations)).

## Deployment

The build output in `dist/` is a static site — deploy it to any static host (Netlify, Vercel, GitHub Pages, S3, nginx).

```bash
npm run build          # emits dist/
```

- Serve `dist/` as static files; `dist/index.html` must be the fallback document so client-side routes resolve on a hard refresh.
- No environment variables or secrets are needed at build or runtime.
- `public/favicon.svg` is copied to the root of `dist/` automatically.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| "The trivia service is busy (rate limit)" | OpenTDB rate limit (code 5 or HTTP 429) | Wait a few seconds and press **Try again** |
| "No questions matched those settings" | The filters are too narrow for OpenTDB | Widen difficulty/type or pick another category |
| "Could not load categories" | Network or API outage | The quiz still works with "Any Category"; press **Retry** to refetch |
| History is empty | Different browser/profile/device, or site data was cleared | History is device-local by design |
| Changes do not appear | Stale dev server or cache | Restart `npm run dev`, hard-reload, and confirm `npm run build` passes |
| Port 5173 is busy | Another dev server is running | Stop it or run `npm run dev -- --port 5174` |

## Known limitations

- **No authentication.** Quiz history is shared by everyone using the same browser profile. Adding accounts requires a backend service (Firebase Auth or Supabase Auth); a purely local implementation can only act as a UI gate, never a real security boundary.
- **No backend.** Everything is client-side, so there is no cross-device sync and no server-side record of results.
- **Rate limits.** OpenTDB throttles unauthenticated requests; heavy use can hit code 5.
- **Browser-local storage.** History is capped at 50 entries and is erased with site data.
- **No automated UI tests.** Only the pure utilities are covered by `npm run check`.
- **Not yet implemented:** dark mode, internationalisation, question search/bookmarks, leaderboards, shareable result links.

## Extension guide

- **Add a question type** — extend `QUESTION_TYPES` and the `type` mapping in `src/utils/quizHelpers.js`, then handle the new label in the setup summary.
- **Add a page** — create `src/pages/<Name>.jsx` and register it in `src/App.jsx`; the layout, header and footer are inherited automatically.
- **Add a theme token** — declare `--color-<name>` inside `@theme` in `src/index.css`; the matching utility classes become available with no config file change.
- **Add a persistent feature** — reuse `useLocalStorage` with a namespaced key (for example `opentrivia:bookmarks`) and mirror the history pattern: newest-first, capped, de-duplicated by id.
- **Add accounts** — see [the extension recipes in `docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#10-extension-recipes).

## Documentation index

| Document | Contents |
| --- | --- |
| [`README.md`](README.md) | Setup, features, routes, module reference, troubleshooting |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Module map, data flow, state machine, timer and dialog internals, extension recipes |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Palette, typography, spacing, motion, component states, accessibility rules |

No license file is present in the repository; treat the project as private unless one is added.
