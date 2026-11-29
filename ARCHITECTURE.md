# ExamFlow — Software Architecture

## 1. Overview

ExamFlow is a pure frontend Single-Page Application (SPA) built with **React 19**, **React Router DOM v7**, **Context API**, **useReducer**, and **Vite**. It operates autonomously in the browser using versioned `localStorage` and `sessionStorage` schemas with no backend runtime dependencies.

## 2. Folder Structure

```text
examflow/
├── public/                 # Static assets (favicon.svg)
├── src/
│   ├── components/
│   │   ├── analytics/      # SVG TrendLineChart, HorizontalBarChart, PassFailDonutChart
│   │   ├── common/         # Button, Input, Select, SearchBar, Modal, Toast, Pagination, DataTable, EmptyState, ErrorBoundary, Skeleton, ThemeToggle, Tooltip, Icons
│   │   ├── dashboard/      # StatCard
│   │   ├── examination/    # ExamCard, ExamTimer, ProgressBar, QuestionCard, QuestionPalette
│   │   └── layout/         # Navbar, Sidebar, AppLayout
│   ├── context/            # AuthContext, ExamDataContext, ThemeContext, ToastContext
│   ├── data/
│   │   ├── questions/      # 7 category modules (15+ verified questions each)
│   │   ├── seedExams.js    # 8 curated seed assessments
│   │   └── seedQuestions.js
│   ├── hooks/              # useExamSession (with examReducer), useExamTimer, usePagination, useDebounce, useLocalStorage, useTheme
│   ├── pages/              # 14 route pages (lazy loaded via React.lazy + Suspense)
│   ├── routes/             # ProtectedRoute guard
│   ├── services/           # storageService.js (versioned schemas, validation, recovery)
│   ├── styles/             # tokens.css, global.css, components.css, exam.css
│   ├── tests/              # Vitest unit & React Testing Library integration suites
│   ├── utils/              # scoring.js, timer.js, validation.js, analytics.js, csv.js, examNavigation.js, constants.js, id.js
│   ├── App.jsx
│   └── main.jsx
├── e2e/                    # Playwright end-to-end specifications
├── vercel.json             # SPA rewrites and cache/security headers
└── vite.config.js          # Vite & Vitest coverage configuration
```

## 3. State Management & Data Flow

1. **ThemeContext (`examflow_v1_settings`)**: Persists theme (`light` / `dark`), `reducedMotion`, `tabSwitchWarnings`, and `preferFullscreen` preferences. Synchronizes across tabs via the `storage` event.
2. **ToastContext**: Ephemeral accessible notification queue (`aria-live="polite"`) with bounded stack size and cleanup timers.
3. **AuthContext (`examflow_v1_users`, `examflow_v1_session`)**: Simulated frontend authentication supporting Student and Administrator demo profiles, validation, `Remember me` (`localStorage` vs `sessionStorage`), and profile name updates. Never stores passwords or secrets.
4. **ExamDataContext (`examflow_v1_exams`, `examflow_v1_questions`, `examflow_v1_active_attempt`, `examflow_v1_submissions`)**: Central data store validating persisted envelopes on load, restoring defaults if corrupted, and exposing immutable CRUD actions and unique submission recording.
5. **useExamSession + `examReducer`**: Local reducer governing live examination state transitions (`SELECT_ANSWER`, `CLEAR_ANSWER`, `TOGGLE_REVIEW`, `GO_TO_QUESTION`, `NEXT_QUESTION`, `PREV_QUESTION`, `RECORD_TAB_SWITCH`) with automatic local persistence, `useRef` submission locking (`submitLockRef`), and cross-tab detection (`BroadcastChannel` + `localStorage` tab lock).

## 4. Immutable Snapshot Model

When a student starts an exam from `ExamInstructionsPage`:
- `examSnapshot` and `questionSnapshots` are deep-cloned via `structuredClone`.
- Even if an administrator later edits or deletes the exam or questions in `AdminDashboardPage`, both active attempts and historical `submissions` retain the exact questions, options, marks, and negative marking configuration active when the attempt began.

## 5. Timer & Recovery Architecture

- Instead of storing a mutable decrementing counter, ExamFlow records `startedAtMs` and an absolute `deadlineMs = startedAtMs + durationSeconds * 1000`.
- `useExamTimer` computes `remainingSeconds = calculateRemainingSeconds(deadlineMs, Date.now(), durationSeconds)`.
- `visibilitychange` and `focus` listeners resynchronize the clock immediately when returning from background tabs.
- System clock backward skew is clamped to `maxDurationSeconds` so rolling back the OS clock cannot grant extra examination time.
- Expired attempts trigger `onExpire` once via `expiredFiredRef` and `submitLockRef`.

## 6. Performance & Accessibility

- **Code Splitting**: Every page is loaded via `React.lazy()` inside `<Suspense fallback={<PageSkeleton />}>`.
- **No Timer Screen-Reader Spam**: `ExamTimer` sets `aria-live="off"` so screen readers do not announce every second tick.
- **Keyboard & Focus Management**: `Modal` traps Tab focus, closes on `Escape`, and restores focus on close; all interactive controls use native `<button>` or `<a href>` elements with `:focus-visible` rings.
