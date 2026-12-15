# Design System — "Ink & Ledger"

The visual and interaction rules for OpenTrivia. This document is the reference for anyone changing the UI: if a change is not covered by a rule here, add the rule first.

> Direction: **Quiet Precision** — one focal object per screen, indigo-free navy ink on warm paper, a single brass brand accent, borders instead of shadows, restrained motion.

---

## 1. Principles

1. **One focal object per screen.** The Dashboard leads with the record; Setup with the form; Quiz with the question; Results with the score; History with the ledger. Supporting content is quiet.
2. **Ink over decoration.** Surfaces are separated by a 1 px border and a small change in background value — never by a drop shadow. The app uses **no box-shadow utilities at all**.
3. **Colour carries meaning.** Navy = action and selection, green = correct, brick = incorrect/danger, brass = brand only. Decorative colour is not allowed.
4. **Never communicate with colour alone.** Every state also has text, an icon, a shape or a position change.
5. **Restrained motion.** Movement is used to explain a change (a question arriving, a bar filling), never to decorate.
6. **Warm paper, cool ink.** The canvas is warm (`#F7F4EE`), cards are white, and the ink is a cool near-black. The brass mark is the only saturated warm element.

## 2. Colour

### 2.1 Tokens

All tokens live in the `@theme` block of `src/index.css`; there is no `tailwind.config.js`.

| Token | Value | Role | Where it appears |
| --- | --- | --- | --- |
| `primary` | `#1D3557` | Action, selection, progress | Primary buttons, links, active nav pill, selected radio, progress fill, timer bar |
| `primary-dark` | `#14263F` | Primary hover | Hover state of primary buttons and links |
| `primary-soft` | `#E9EEF4` | Selected surface | Active nav pill, selected radio/segment, text selection, answer hover |
| `background` | `#F7F4EE` | Canvas | Page background (warm paper) |
| `surface` | `#FFFFFF` | Raised surface | Cards, header, footer, inputs, dialogs |
| `ink` | `#1B2430` | Primary text | Headings, body copy, brand mark icon |
| `muted` | `#5E6B78` | Secondary text | Meta rows, helper text, inactive navigation |
| `line` | `#E3DED3` | Border, divider | Card borders, table dividers, progress tracks |
| `line-strong` | `#D8D2C6` | Emphasis border | Hover borders, neutral dots, scrollbar thumb |
| `faint` | `#F1EEE7` | Neutral fill | Ghost-button hover, unanswered pill |
| `accent` | `#A8864F` | Brand accent | The logo mark only |
| `success` | `#2F7D5B` | Correct fill | Score strip segments, correct letter tile, check icon |
| `success-ink` | `#256B4D` | Correct text | "Correct!" feedback, correct answer text, success stat value |
| `success-soft` | `#EAF4EF` | Correct surface | Correct answer option, feedback panel, success pill |
| `error` | `#B3261E` | Incorrect / danger | Wrong answer tile, error text, danger button, timer warning |
| `error-dark` | `#8F1D17` | Danger hover | Hover state of danger buttons |
| `error-soft` | `#FBEDEA` | Incorrect surface | Wrong answer option, error panel, danger-outline hover |

### 2.2 Rules

- **The brass accent is rationed.** It appears on the 36 px brand mark and nowhere else. If a second brass element is needed, the brand mark loses it first.
- **Green and red are semantic only.** They never appear as decoration, buttons or page chrome.
- **Navy is the only action colour.** A screen should never show two competing primary buttons.
- **No raw palette values in components.** Use the semantic tokens (`text-ink`, `border-line`, `bg-surface`); never `slate-100`, `red-600`, `white`, etc. This keeps the warm/cool balance intact.
- **Opacity modifiers are allowed for tints only** (`border-error/20`, `bg-primary-soft/30`) — never for text that must meet contrast.

### 2.3 Measured contrast

| Pair | Ratio | Verdict |
| --- | --- | --- |
| `primary` on `surface` / white on `primary` | 12.36:1 | AAA |
| `primary` on `background` | 11.26:1 | AAA |
| `primary` on `primary-soft` | 10.59:1 | AAA |
| `ink` on `faint` | 13.51:1 | AAA |
| `error` on `error-soft` | 5.73:1 | AA |
| `success-ink` on `success-soft` | 5.68:1 | AA |
| `muted` on `surface` | 5.45:1 | AA |
| `muted` on `background` | 4.97:1 | AA |
| white on `success` | 4.99:1 | AA |
| white on `error` | 6.54:1 | AA |
| `ink` on `accent` | 4.61:1 | AA (icon on the brand mark) |

Borders (`line` on `surface`) are intentionally subtle — they are structural, not the sole indicator of an interactive control, and every control also has a label, a background difference or a focus ring.

## 3. Typography

**Inter** (400 / 500 / 600 / 700) is loaded from Google Fonts with `display=swap` and preconnect hints, falling back to the system UI stack.

| Role | Class | Size | Weight | Tracking |
| --- | --- | --- | --- | --- |
| Display (Dashboard) | `text-[2.75rem] sm:text-6xl` | 44 → 60 px | 600 | `-0.035em` |
| Page title | `text-3xl sm:text-4xl` | 30 → 36 px | 600 | `-0.03em` |
| Brand wordmark | `text-[17px]` | 17 px | 600 | `tracking-tight` |
| Section title | `text-lg` / `text-[15px]` | 18 / 15 px | 600 | default |
| Question | `text-xl sm:text-2xl` | 20 → 24 px | 600 | `-0.01em` |
| Score value | `text-2xl sm:text-3xl` | 24 → 30 px | 600 | `-0.02em` |
| Body | `text-base` / `text-sm` | 16 / 14 px | 400 | default |
| Review question | `text-[15px]` | 15 px | 500 | default |
| Label / legend | `text-[11px]` | 11 px | 500 uppercase | `0.08em` |
| Caption / meta | `text-xs` | 12 px | 400 | default |

Rules:

- Body copy is `leading-relaxed`; headings use tight leading (`leading-[1.02]` on the display size) and tight tracking.
- Numerals that change in place (timer, score, percentages, counters) use `tabular-nums`.
- Measure is capped: `max-w-md` (Dashboard intro), `max-w-lg` (page intro), `max-w-sm` (empty state and dialog).
- The display heading is capped at `max-w-[11ch]` so it stays two lines at every width.
- Uppercase is reserved for 11 px legends and table headers.

## 4. Layout and spacing

| Context | Container |
| --- | --- |
| App shell (header, main, footer) | `max-w-5xl` |
| Setup page | `max-w-4xl` |
| Results page | `max-w-3xl` |
| Quiz page | `max-w-2xl` |
| Dialog | `max-w-sm` |

- Page padding: `px-4 py-10 sm:px-6 sm:py-14`; the footer uses `px-4 py-4 sm:px-6`.
- Vertical rhythm between page sections: `space-y-8 sm:space-y-10`.
- Breakpoints used: `sm` (640 px) and `lg` (1024 px). Below `sm` the header collapses to a disclosure menu; below `lg` the setup page becomes one column, the history table becomes stacked rows, and the dashboard record drops under the hero.
- Radii: `rounded-md` (6 px, letter tiles), `rounded-lg` (8 px, buttons, inputs, dialogs, small cards), `rounded-xl` (12 px, page cards and answer options), `rounded-[10px]` (brand mark), `rounded-full` (pills, dots, bars).
- Borders: 1 px `border-line` everywhere; `border-line-strong` for hover emphasis; `border-success/35` and `border-error/35` for answer states.
- Sticky elements: the header (`sticky top-0 z-40`) and the setup summary card (`lg:sticky lg:top-24`).

## 5. Motion

All motion is CSS-only, defined in `src/index.css`. The shared easing is `cubic-bezier(0.22, 1, 0.36, 1)`.

| Utility | Keyframes | Duration | Use |
| --- | --- | --- | --- |
| `.animate-rise-in` | fade + 8 px up | 280 ms | Page content, feedback panels |
| `.animate-question-in` | fade + 12 px from the right | 280 ms | New question entering |
| `.animate-segment-in` | fade + scaleX from 0 | 420 ms | Results score strip |
| `.animate-bar-in` | fade + scaleX from 0 | 500 ms | Dashboard and history accuracy bars |
| `.animate-check-pop` | fade + scale from 0.85 | 200 ms | Correct/incorrect icons |
| `.animate-menu-in` | fade + 6 px down | 160 ms | Mobile navigation panel |
| `.animate-dialog-in` | fade + 8 px up + 0.98 scale | 180 ms | Dialog panel |
| `.animate-fade-in` | fade | 140 ms | Dialog backdrop |

Inline transitions:

- Buttons: `transition-[background-color,border-color,color,transform] duration-150`, `active:scale-[0.99]`.
- Answer options, nav links, radio labels: `transition-colors`.
- Progress and timer bars: `transition-transform duration-200 ease-linear`.
- The timer switches to the error colour at ≤ 5 s remaining.

**Reduced motion.** `prefers-reduced-motion: reduce` collapses every animation to ~0.01 ms with zero delay. Colour and opacity feedback stays, so the answer states remain legible without movement.

## 6. Component states

### Buttons

| Variant | Style |
| --- | --- |
| `primary` | `bg-primary text-white`, hover `bg-primary-dark` |
| `secondary` | `border border-line bg-surface text-ink`, hover `bg-background` |
| `ghost` | `text-muted`, hover `bg-faint text-ink` |
| `danger` | `bg-error text-white`, hover `bg-error-dark` |
| `dangerOutline` | bordered, `text-error`, hover `border-error/25 bg-error-soft` |
| `dangerGhost` | `text-error`, hover `bg-error-soft` |

Sizes: `sm` (36 px), `md` (40 px), `lg` (44 px, 48 px on `sm`). Disabled buttons use `opacity-60` and `cursor-not-allowed`.

### Answer option

| State | Treatment |
| --- | --- |
| Default | `border-line bg-surface`; letter tile `bg-background text-muted` |
| Hover | `border-primary/40 bg-primary-soft/30`; letter tile border/text turn navy |
| Selected (correct) | `border-success/35 bg-success-soft`; green tile with white letter; check icon |
| Selected (wrong) | `border-error/35 bg-error-soft`; brick tile with white letter; cross icon |
| Unselected after answering | `border-line bg-surface opacity-50` |
| Timed out | Treated as unanswered: brick feedback panel, "Time's up. The correct answer is …" |

The answer label is always accompanied by a letter tile and, once answered, by an icon plus a written result — never colour alone.

### Form controls

- **Radio group (difficulty, type):** selected = `border-primary bg-primary-soft text-primary` with a native radio in `accent-primary`; unselected = `border-line bg-surface` with `hover:border-line-strong`.
- **Segmented group (count, time):** a `bg-background` track with `p-1`; the active chip is `bg-surface text-primary ring-1 ring-line`.
- **Select:** `appearance-none` with a chevron icon, `hover:border-line-strong`, disabled while categories load.

### Navigation

- Active link: `bg-primary-soft font-medium text-primary`.
- Inactive link: `text-muted hover:bg-background hover:text-ink`.
- The quiz route hides the navigation entirely so nothing can be clicked mid-quiz.

### Dialog

- Backdrop: `bg-ink/40` over the full viewport, rendered through a portal.
- Panel: `bg-surface`, `border-line`, `rounded-xl`, `max-w-sm`.
- Actions stack `flex-col-reverse` on mobile (the safe action closest to the thumb) and sit in a row on `sm`.
- Focus starts on the cancel button; `Esc` and the backdrop cancel.

### Score strip

A row of one segment per question: green = correct, brick = incorrect, `bg-line` = unanswered. Segments are decorative (`aria-hidden`) and are mirrored by the written stats and by the answer review.

## 7. Accessibility rules

- Every interactive element is a native `button`, `a` or `input`; no click handlers on `div`s.
- Global focus ring: `outline: 2px solid var(--color-primary); outline-offset: 2px` on `:focus-visible`.
- Keyboard map:

| Key | Context | Action |
| --- | --- | --- |
| `A`–`D` | Quiz, unanswered | Select answer 1–4 |
| `1`–`4` | Quiz, unanswered | Select answer 1–4 |
| `Tab` / `Shift+Tab` | Dialog | Cycle inside the dialog only |
| `Esc` | Dialog | Cancel and restore focus |

- Shortcut handling ignores key events originating in `INPUT`, `TEXTAREA` or `SELECT`, and ignores any event with `metaKey`, `ctrlKey` or `altKey`.
- ARIA: `role="timer"` on the countdown, `role="progressbar"` with `aria-valuenow` on quiz progress, `role="status"` on answer feedback, `role="group"` with `aria-labelledby` on the answer list, `aria-modal="true"` plus `aria-labelledby`/`aria-describedby` on dialogs, `aria-expanded`/`aria-controls` on the mobile menu button.
- Icon-only controls carry `aria-label`; decorative icons carry `aria-hidden="true"`.
- Minimum text size is 11 px and only for uppercase legends; all body copy is 14 px or larger.

## 8. Do / don't

| Do | Don't |
| --- | --- |
| Use semantic tokens (`bg-surface`, `text-muted`) | Hard-code hex values or Tailwind palette classes in components |
| Use a 1 px border for separation | Add drop shadows or glass/blur effects |
| Keep brass for the brand mark | Spread the accent across badges and highlights |
| Pair every colour state with text or an icon | Signal correct/incorrect with colour alone |
| Animate entrances and state changes only | Animate on scroll or loop decoration |
| Keep motion ≤ 500 ms with the shared easing | Add bounce, elastic or parallax effects |
| Cap measures (`max-w-*`) and use `leading-relaxed` for body copy | Let body copy run to the container edge |
| Test at ~500 px and ~1280 px plus a 390 px pass | Design only at desktop width |
| Respect `prefers-reduced-motion` | Add JS animation loops |
