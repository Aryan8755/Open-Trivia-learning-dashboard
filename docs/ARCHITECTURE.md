# Architecture

Technical reference for OpenTrivia: how the pieces fit together, why they are shaped this way, and how to extend them safely.

> Audience: developers maintaining or extending the app. For setup and usage see the [README](../README.md); for visual rules see [DESIGN.md](DESIGN.md).

---

## 1. Principles

1. **Frontend only.** No server, no database, no build-time secrets. The only network dependency is the public OpenTDB API.
2. **One source of truth.** The quiz lifecycle and the persisted history live in `QuizContext`. Pages never own cross-page state.
3. **Pure logic stays pure.** `src/utils` has no React and no I/O, so it can be asserted directly in `scripts/selfcheck.mjs`.
4. **Effects belong to the component that needs them.** Timer wiring, keyboard shortcuts, `beforeunload` and scroll reset are page-level effects; they do not leak into the context.
5. **CSS-only motion.** Animations are keyframes and transitions in `src/index.css`; no animation library, no JS tweening.
6. **Boring, boring, boring.** No state library, no router data loaders, no custom build pipeline. Standard library and platform features first.

## 2. Module map

| Layer | Module | Responsibility |
| --- | --- | --- |
| Entry | `src/main.jsx` | Mounts `StrictMode → BrowserRouter → QuizProvider → App` |
| Routing | `src/App.jsx` | Declarative route table; one layout route, five pages, catch-all redirect |
| Shell | `src/components/layout/Layout.jsx` | Header + main column + footer; resets scroll on navigation |
| Shell | `src/components/layout/Header.jsx` | Desktop nav, mobile disclosure menu, brand mark; hides nav during a quiz |
| State | `src/contexts/QuizContext.jsx` | Reducer, actions, result computation, history persistence |
| State | `src/hooks/useQuiz.js` | Context accessor that throws a named error outside the provider |
| State | `src/hooks/useLocalStorage.js` | JSON-backed storage with in-memory fallback |
| Time | `src/hooks/useTimer.js` | Deadline countdown with pause/resume and one-shot expiry |
| Data | `src/services/triviaApi.js` | OpenTDB requests, error-code mapping, category cache |
| Domain | `src/utils/quizHelpers.js` | Question normalisation, labels, formatting, statistics, ids |
| Domain | `src/utils/decodeHtml.js`, `shuffleArray.js`, `cx.js` | Decoding, shuffling, class composition |
| UI | `src/components/common/index.jsx` | `Button`, `Spinner`, `LoadingSpinner`, `ErrorMessage`, `EmptyState`, `ConfirmationModal` |
| UI | `src/components/quiz/*` | Setup form, timer, progress, question card, answer option |
| UI | `src/components/results/*` | Summary strip, answer review, action row |
| UI | `src/components/dashboard/RecentActivity.jsx` | Four most recent results with accuracy bars |
| Pages | `src/pages/*.jsx` | Thin composition of components + context reads |

## 3. Runtime data flow

### 3.1 Starting a quiz

```
QuizSetup.handleStart(config)
  → QuizContext.startQuiz(config)
      dispatch START                       → status = 'loading'
      await fetchQuestions(config)         → services/triviaApi.js
          GET https://opentdb.com/api.php?amount=…&category=…&difficulty=…&type=…
          map response_code → message      → throw new Error(message) on codes 1–5
          results.map(normalizeQuestion)   → decode entities + Fisher–Yates shuffle
      dispatch LOADED { questions }         → status = 'active', index = 0, answers = []
  → navigate('/quiz')
```

`QuizSetup` resets the reducer when the page mounts, so arriving at `/setup` always abandons any previous in-flight quiz.

### 3.2 Answering a question

```
AnswerOption.onSelect(index)   ─or─   window keydown (A–D / 1–4)
  → submitAnswer(index, duration - remaining)
      dispatch ANSWER
        guards: status === 'active' AND answers[currentIndex] is empty
        stores { selectedIndex, isCorrect, timeSpent }
  → QuestionCard re-renders in the answered state
      correct option  → success-soft + success-ink + check icon
      selected wrong  → error-soft + error + cross icon
      others          → dimmed, disabled
```

The answer is recorded **once per question**: the reducer ignores a second `ANSWER` for an index that already has one, so double clicks, keyboard repeats and the timeout path cannot overwrite it.

### 3.3 Timing out

```
useTimer tick → remaining reaches 0
  → onExpire()                       (fires once; guarded by expiredRef)
      submitAnswer(null, duration)   → records an unanswered question
      setTimeout(nextQuestion, 900) → 900 ms of feedback, then advance
```

While the exit dialog is open the timer is **paused** (`running: false`), so the countdown cannot expire behind the modal.

### 3.4 Finishing and persisting

```
dispatch NEXT on the last question
  → finishQuiz(state)
      answers  = questions.map((_, i) => answers[i] ?? { selectedIndex: null, isCorrect: false, timeSpent: 0 })
      correct  = answers.filter(a => a.isCorrect).length
      unanswered = answers.filter(a => a.selectedIndex === null).length
      accuracy = Math.round(correct / total * 100)
      result   = { id, category, difficulty, type, total, correct, incorrect, unanswered, accuracy, timeTaken, date, config }
  → status = 'finished'
  → useEffect persists once: setStoredHistory(prev => prev.some(i => i.id === result.id) ? prev : [result, ...prev].slice(0, 50))
  → QuizPage sees status 'finished' → <Navigate to="/results" replace />
```

`Results` snapshots `result`, `questions` and `answers` into local state on mount, so pressing **Retake Quiz** (which replaces the live quiz state) cannot mutate the summary the user is still looking at.

## 4. State model

```ts
{
  status: 'idle' | 'loading' | 'active' | 'finished' | 'error',
  config: null | { amount, category, categoryName, difficulty, type, timePerQuestion },
  questions: [],          // normalised questions of the current quiz
  currentIndex: 0,
  answers: [],           // { selectedIndex, isCorrect, timeSpent } per question
  result: null,          // finished result (same shape as a history entry)
  error: null,
}
```

### Invariants

| Invariant | Enforced by |
| --- | --- |
| A question can be answered only once | `ANSWER` guard in the reducer |
| `NEXT` is impossible without an answer | `NEXT` guard in the reducer |
| An expired question is recorded as unanswered, then advances | `useTimer` expiry callback |
| A finished quiz is persisted exactly once | `result.id` de-duplication in the persistence effect |
| History is newest-first and capped at 50 | `setStoredHistory` updater |
| The countdown never grants extra time across a pause | `remainingMsRef` in `useTimer` |
| The quiz page never renders an invalid state | `Navigate` guards in `QuizPage` (`finished → /results`, otherwise `→ /setup`) |

### Context value

`value` is memoised with `useMemo` over `[state, history, …callbacks]`, so consumers re-render when the reducer state or the stored history actually changes — not on every parent render. Callbacks (`startQuiz`, `submitAnswer`, `nextQuestion`, `resetQuiz`, `clearHistory`) are `useCallback`-stable.

## 5. Timer internals

`useTimer({ duration, resetKey, running, onExpire })` is deliberately stateless with respect to the quiz: it owns only the countdown.

- **Deadline, not ticks.** The deadline is `Date.now() + remainingMs`; each 250 ms tick computes `ceil((deadline - now) / 1000)`. A throttled background tab therefore still shows the correct value and still expires on time.
- **Reset.** `duration` or `resetKey` changing resets `remainingMsRef` to `duration * 1000` and clears the expired flag. `resetKey` is the question index.
- **Pause.** When `running` flips to `false` the interval is cleared and the remaining milliseconds are stored in the ref. When it flips back to `true`, the deadline is rebuilt from that value — so resuming continues the countdown instead of restarting it.
- **One-shot expiry.** `expiredRef` ensures `onExpire` runs once per question, even if a tick lands exactly on zero more than once.
- **Caller-owned reaction.** `QuizPage` decides what expiry means (record an unanswered question, wait 900 ms, advance).

`useTimer` exposes seconds as a whole number because the UI shows integer seconds; the internal precision is milliseconds.

## 6. Dialog internals

`ConfirmationModal` (in `src/components/common/index.jsx`) is shared by **Exit Quiz** and **Clear History**.

- **Portal.** The dialog renders with `createPortal(..., document.body)`. React still treats it as a child of the component that renders it (context and event bubbling are preserved), but it is physically attached to `<body>`, so the fixed overlay covers the entire viewport instead of being clipped by an ancestor. This is the documented use case for `createPortal`.
- **Focus.** On open, focus moves to the cancel button. A `Tab`/`Shift+Tab` handler keeps focus inside the dialog (wrapping at both ends) and pulls focus back if it somehow escapes. On close, focus is restored to the element that opened the dialog.
- **Escape and backdrop.** `Esc` and a click on the backdrop cancel; `onMouseDown` is used so a drag that ends outside the dialog does not close it.
- **Scroll lock.** `document.body.style.overflow` is set to `hidden` while open and restored to its previous value on close.
- **Stable lifecycle.** The open effect depends only on `open`. The latest `onCancel` is stored in a ref, so a parent that re-renders every second (the quiz timer) cannot restart the effect and yank focus back to the cancel button.

## 7. Routing model

Routing uses React Router's **declarative mode**:

- `<Routes>` wraps the tree; the parent `<Route element={<Layout />}>` has **no path segment**, so it acts as a layout route and renders its child through `<Outlet>`.
- `<Route index …>` provides the `/` route inside that layout.
- `<Navigate to="…" replace />` performs the redirects (`/quiz` → `/setup` or `/results`, `*` → `/`), replacing the history entry so the back button skips the redirect.
- `useLocation()` provides the pathname used by the layout (scroll reset) and the header (hide navigation during a quiz, close the mobile menu on navigation).

No data loaders or actions are used: all data fetching is triggered by user intent inside the page components.

## 8. Styling architecture

Tailwind CSS v4 is configured **CSS-first**. There is no `tailwind.config.js`:

```css
@import "tailwindcss";

@theme {
  --color-primary: #1d3557;
  /* … */
}
```

- `--color-*` variables declared in `@theme` automatically generate the matching utilities (`bg-primary`, `text-muted`, `border-line`, `hover:bg-primary/40`, …).
- `@tailwindcss/vite` is registered as a Vite plugin, so the build needs no PostCSS configuration.
- The base layer sets body colours, the caret, selection highlight, scrollbar styling and the global `:focus-visible` outline.
- Motion lives in the same file as keyframes plus small `.animate-*` utility classes; the `prefers-reduced-motion` block collapses them.

## 9. Performance notes

- The category list is fetched once per session and cached in a module-level variable.
- The quiz context value is memoised; `useCallback` keeps action identities stable so consumer memoisation is possible.
- Question text and answers are rendered as plain text — entity decoding happens once, at normalisation time, via a detached `<textarea>`.
- The bundle is a single JS chunk plus one CSS file (~304 kB JS / ~95 kB gzipped, ~29 kB CSS / ~6 kB gzipped). Route-level code splitting is not used because the app is small; if the bundle grows, `React.lazy` on the pages is the first lever.

## 10. Extension recipes

### Recipe 1 — Add a question type

1. Add the option to `QUESTION_TYPES` in `src/utils/quizHelpers.js`.
2. Map the API value to a label in `typeLabel()`.
3. If the type is not sent as the OpenTDB `type` parameter, translate it in `fetchQuestions` (`src/services/triviaApi.js`).

### Recipe 2 — Add a page

1. Create `src/pages/<Name>.jsx`.
2. Register `<Route path="<name>" element={<Page />} />` inside the layout route in `src/App.jsx`.
3. Add a navigation entry in `navItems` (`src/components/layout/Header.jsx`).

### Recipe 3 — Add a dashboard statistic

1. Compute it in `getHistoryStats()` (`src/utils/quizHelpers.js`) and cover it with an assertion in `scripts/selfcheck.mjs`.
2. Render it with the existing `RecordRow` pattern in `src/pages/Dashboard.jsx`.

### Recipe 4 — Add another persisted collection

Mirror the history pattern: a namespaced key (`opentrivia:<feature>`), newest-first ordering, a size cap, and de-duplication by a generated id. Keep the storage helper generic — `useLocalStorage` already is.

### Recipe 5 — Add dark mode

Add a second set of `--color-*` tokens under a `.dark` class or `prefers-color-scheme` block and toggle it on `<html>`. The component layer needs no changes because it only uses semantic tokens (`primary`, `surface`, `muted`, `line`…), never raw palette values.

### Recipe 6 — Add internationalisation

Extract the visible strings into a dictionary module and read them through a context or `Intl` APIs. `formatDate` already uses `toLocaleString`, so dates localise automatically.

### Recipe 7 — Swap the question provider

`fetchQuestions` is the only place that knows about OpenTDB. Implement the same contract — resolve to an array of normalised questions, reject with an `Error` carrying a user-facing message — and update `src/services/triviaApi.js` plus the category loader.

### Recipe 8 — Add authentication without a database

Two viable shapes:

**Hosted auth (real security).** Add Firebase Auth or Supabase Auth, store the provider's `uid` in the context, key the history by user (`opentrivia:history:<uid>`), and gate the routes with a `ProtectedRoute` wrapper. No application database is required — the auth service is the system of record for identity.

**Browser-only auth (demo gate only).** Hash the password with PBKDF2 + a per-user salt via the Web Crypto API, store the users in `localStorage`, and keep a session token in `sessionStorage`. This is bypassable by anyone with devtools access and provides no real protection — suitable only for demos.

In both cases the work touches:

| File | Change |
| --- | --- |
| `src/contexts/AuthContext.jsx` (new) | `user`, `signIn`, `signUp`, `signOut`, `loading` |
| `src/components/common/ProtectedRoute.jsx` (new) | Redirects to `/login` when there is no session |
| `src/App.jsx` | Public `/login` and `/signup` routes; protect the layout route |
| `src/main.jsx` | Compose `AuthProvider` above `QuizProvider`; key `QuizProvider` by user id so history reloads and quiz state resets on account change |
| `src/contexts/QuizContext.jsx` | Make the history key user-scoped instead of the global `opentrivia:history` |
| `src/components/layout/Header.jsx` | Show the account name and a sign-out action (plus a mobile menu entry) |
| `src/pages/QuizHistory.jsx`, `src/pages/Dashboard.jsx` | No change — they read `history` from the context |

Keying `QuizProvider` by user id is the simplest correct approach: `useLocalStorage` reads its key only on mount, so remounting the provider is what makes a different user's history load.

## 11. Decisions and trade-offs

| Decision | Alternative | Why |
| --- | --- | --- |
| One context + reducer | Redux, Zustand, page-local state | The state graph is small; a reducer keeps transitions testable without a dependency |
| Results snapshot in `Results` | Reading live context on every render | A retake replaces the live quiz state; the snapshot keeps the summary stable |
| Deadline-based timer | `setInterval` countdown | Survives tab throttling and lets pause/resume preserve the exact remaining time |
| Portal for dialogs | In-place modal markup | The overlay must cover the sticky header and ignore ancestor clipping |
| CSS-first Tailwind config | `tailwind.config.js` | Matches Tailwind v4's direction and removes a file |
| `localStorage` history | A backend database | Keeps the app deployable as static files with no credentials |
| Fetch API, no SDK | OpenTDB SDK | The API surface is two GET endpoints; the SDK adds nothing |

## 12. Testing strategy

| Layer | Tool | Coverage |
| --- | --- | --- |
| Pure utilities | `node scripts/selfcheck.mjs` (`npm run check`) | Shuffle, normalisation, formatting, statistics, thresholds, ids |
| Components and flows | Browser automation (Chrome DevTools) | Quiz flow, timer pause/expiry, dialog focus behaviour, results, history, responsive layout, reduced motion, console cleanliness |
| Production bundle | `npm run build` + `npm run preview` | Same flows against the built output |

The missing layer is an automated component/integration runner. Adding Vitest and React Testing Library would let the dialog focus behaviour and the reducer transitions be asserted on every commit rather than verified manually.

## 13. File-by-file responsibilities

| File | Key exports | Notes |
| --- | --- | --- |
| `src/main.jsx` | — | Provider composition and `StrictMode` |
| `src/App.jsx` | `App` | Route table |
| `src/index.css` | — | `@theme` tokens, base layer, keyframes, reduced motion |
| `src/contexts/QuizContext.jsx` | `QuizContext`, `QuizProvider` | Reducer + persistence |
| `src/hooks/useQuiz.js` | `useQuiz` | Guarded context accessor |
| `src/hooks/useTimer.js` | `useTimer` | Countdown with pause/resume |
| `src/hooks/useLocalStorage.js` | `useLocalStorage` | JSON storage with fallback |
| `src/services/triviaApi.js` | `fetchCategories`, `fetchQuestions` | OpenTDB client |
| `src/utils/quizHelpers.js` | `DEFAULT_CONFIG`, `DIFFICULTIES`, `QUESTION_TYPES`, `QUESTION_COUNTS`, `TIMER_OPTIONS`, `normalizeQuestion`, `difficultyLabel`, `typeLabel`, `formatDate`, `formatDuration`, `getAccuracyMessage`, `getHistoryStats`, `createId` | Pure helpers |
| `src/utils/decodeHtml.js` | `decodeHtml` | Entity decoding |
| `src/utils/shuffleArray.js` | `shuffleArray` | Fisher–Yates |
| `src/utils/cx.js` | `cx` | Conditional class names |
| `src/components/common/index.jsx` | `buttonClasses`, `Button`, `Spinner`, `LoadingSpinner`, `ErrorMessage`, `EmptyState`, `ConfirmationModal` | Shared UI primitives |
| `src/components/layout/Layout.jsx` | `Layout` | App shell |
| `src/components/layout/Header.jsx` | `Header` | Navigation |
| `src/components/dashboard/RecentActivity.jsx` | `RecentActivity` | Last four results |
| `src/components/quiz/QuizConfiguration.jsx` | `QuizConfiguration` | Setup form and summary |
| `src/components/quiz/QuizTimer.jsx` | `QuizTimer` | Countdown display |
| `src/components/quiz/QuizProgress.jsx` | `QuizProgress` | Segment progress bar |
| `src/components/quiz/QuestionCard.jsx` | `QuestionCard` | Question, options, feedback |
| `src/components/quiz/AnswerOption.jsx` | `AnswerOption` | One answer, all states |
| `src/components/results/ResultSummary.jsx` | `ResultSummary` | Score strip and stats |
| `src/components/results/AnswerReview.jsx` | `AnswerReview` | Per-question review |
| `src/components/results/ResultActions.jsx` | `ResultActions` | Retake / new quiz / back |
| `src/pages/Dashboard.jsx` | `Dashboard` | Stats and recent activity |
| `src/pages/QuizSetup.jsx` | `QuizSetup` | Setup page |
| `src/pages/QuizPage.jsx` | `QuizPage` | Active quiz, timer, keyboard, exit dialog |
| `src/pages/Results.jsx` | `Results` | Snapshot + retake |
| `src/pages/QuizHistory.jsx` | `QuizHistory` | History list and clear action |
| `scripts/selfcheck.mjs` | — | Assertion-based utility checks |
