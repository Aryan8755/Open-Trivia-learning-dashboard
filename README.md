# OpenTrivia — Interactive Learning Dashboard

A minimalist trivia dashboard built with React, Vite, and Tailwind CSS. Questions are fetched live from the [Open Trivia Database](https://opentdb.com/); quiz history is stored in the browser.

## Requirements

- Node.js 20.19+ or 22.12+ (required by Vite 8)
- npm

## Setup

```bash
npm install
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173/`).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run check` | Run the utility self-check script (`scripts/selfcheck.mjs`) |

## Pages

| Route | Page |
| --- | --- |
| `/` | Dashboard — quiz stats (completed, total questions, average, best) and recent activity |
| `/setup` | Quiz setup — category, difficulty, question type, number of questions, time per question |
| `/quiz` | Active quiz — one question at a time, per-question timer, locked answers, instant feedback |
| `/results` | Results — score, accuracy, time, answer review, retake / new quiz |
| `/history` | Quiz history — newest first, clear with confirmation |

## How it works

- **Stack:** React 19, React Router DOM 7, React Context + `useReducer`, Tailwind CSS 4 (via `@tailwindcss/vite`), Lucide icons, Fetch API. No backend.
- **State:** `src/contexts/QuizContext.jsx` owns the quiz lifecycle (`idle → loading → active → finished | error`).
- **Timer:** `src/hooks/useTimer.js` counts down from an absolute deadline; expiry auto-submits an unanswered question and advances.
- **API:** `src/services/triviaApi.js` wraps OpenTDB, decodes HTML entities, shuffles answers, and maps API response codes 0–5 to readable errors. Categories are cached for the session.
- **Persistence:** finished quizzes are saved once to `localStorage` under `opentrivia:history`, capped at 50 entries.
- **Theme:** design tokens live in `src/index.css` (`@theme`); primary `#4F46E5`, background `#F8FAFC`, Inter font.

## Project structure

```
src/
  components/   common, layout, dashboard, quiz, results
  contexts/     QuizContext.jsx
  hooks/        useQuiz.js, useTimer.js, useLocalStorage.js
  pages/        Dashboard.jsx, QuizSetup.jsx, QuizPage.jsx, Results.jsx, QuizHistory.jsx
  services/     triviaApi.js
  utils/        quizHelpers.js, cx.js
scripts/
  selfcheck.mjs
```

## Notes

- The OpenTDB API is rate limited; occasional HTTP 429 / response code 5 errors are shown inline with a retry action.
- If no category is available from the API, the form falls back to "Any Category".
- Browser storage is per-device: clearing site data clears quiz history.
