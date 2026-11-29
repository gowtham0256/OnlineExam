# ExamFlow — Technical Interview Guide

This guide explains ExamFlow's architecture, React patterns, algorithms, and design trade-offs in clear, interview-ready language.

## 1. Two-Minute Project Pitch

> "I built **ExamFlow**, an online examination and assessment platform in React, Vite, and Context API that simulates a commercial LMS/assessment SaaS. It ships with 105 verified questions across 7 technical and aptitude categories, a distraction-free exam workspace with an interactive question palette, an absolute-deadline countdown timer that survives browser refreshes, configurable positive and negative marking, dynamic analytics charts, and a simulated administrator CRUD console.
>
> The hardest engineering part was making exam state resilient purely on the frontend: instead of decrementing a counter in React state (which resets on reload or drifts in background tabs), I persist an immutable exam/question snapshot and an absolute `deadlineMs` timestamp in `localStorage`, resynchronize on `visibilitychange` and `focus` events, lock submissions via `useRef` plus unique `attemptId` deduplication, and detect concurrent open tabs with `BroadcastChannel`."

## 2. Why Context API + `useReducer` Instead of Redux?

- **Context API** (`AuthContext`, `ThemeContext`, `ToastContext`, `ExamDataContext`) cleanly separates low-frequency global domains (auth session, theme settings, persisted exam catalog/submissions) without adding external state library overhead.
- Context values are memoized with `useMemo` and callbacks with `useCallback` so consumers do not re-render unnecessarily.
- **`useReducer`** (`examReducer` inside `useExamSession`) governs high-frequency, interdependent transitions during an active exam (`SELECT_ANSWER`, `CLEAR_ANSWER`, `TOGGLE_REVIEW`, `GO_TO_QUESTION`, `NEXT_QUESTION`, `PREV_QUESTION`, `RECORD_TAB_SWITCH`). Having a pure reducer makes every navigation and review-flag edge case deterministic and straightforward to unit-test.

## 3. How Timer Persistence & Recovery Work

1. When a student starts an exam, `ExamInstructionsPage` computes `deadlineMs = Date.now() + durationMinutes * 60 * 1000` and saves the attempt snapshot under `examflow_v1_active_attempt`.
2. `useExamTimer` computes `remainingSeconds = Math.ceil((deadlineMs - Date.now()) / 1000)` on every tick and on `focus` / `visibilitychange` events.
3. **Why not `setInterval` decrementing `seconds - 1`?** Browsers throttle timers in background tabs, and refreshing the page destroys React state. Comparing `Date.now()` against `deadlineMs` guarantees zero drift and instant recovery on reload.
4. **Clock Skew Guard**: `calculateRemainingSeconds` clamps the result to `[0, maxDurationSeconds]` so moving the system clock backward cannot grant extra time.
5. **Duplicate Submission Guard**: `submitLockRef` prevents a simultaneous manual click and timeout expiry (or rapid double clicks) from recording two submissions, backed up by `appendSubmissionUnique` checking `attemptId` uniqueness.

## 4. Scoring Algorithm & Snapshot Immutability

- **Formula**:
  - Unanswered -> `0` marks (no negative penalty).
  - Single-choice exact match -> `+marks`; wrong selection -> `-negativeMarks`.
  - Multiple-answer supports `exact` (full marks only on exact set match) and `partial` (proportional marks if no wrong option is selected).
  - Total score is rounded to 2 decimal places (`roundScore`); percentage is `maxMarks > 0 ? clamp(round((totalScore / maxMarks) * 100), 0, 100) : 0`.
- **Immutable Snapshots**: At exam start, `structuredClone` copies the exam rules and question objects into the attempt, and later into the submission record. If an administrator edits or deletes an exam afterwards, past student results remain 100% intact.

## 5. Custom Hooks & Performance Optimizations

- `React.lazy()` + `Suspense` route-level code splitting keeps the initial bundle small.
- `useDebounce` prevents filtering lag while typing in catalog/history search boxes.
- `usePagination` cleanly slices filtered lists and clamps `currentPage` if items are deleted.
- SVG charts (`TrendLineChart`, `HorizontalBarChart`, `PassFailDonutChart`) eliminate heavy third-party charting bundles.
- Accessible UX: `ExamTimer` sets `aria-live="off"` so screen readers aren't flooded every second, and `Modal` manages keyboard focus trapping and Escape dismissal.

## 6. Common Interview Follow-Ups

- **Q: Is client-side route protection or localStorage secure for real exams?**
  - **A:** No — frontend storage and route guards can always be inspected or modified in DevTools. ExamFlow explicitly documents this as a portfolio simulation; a production high-stakes exam platform would move auth, timer deadlines, answer keys, and grading to an authenticated backend API.
- **Q: How do you handle corrupted `localStorage`?**
  - **A:** Every persisted collection uses a versioned envelope (`schemaVersion: 1`). `storageService.js` wraps `JSON.parse` in `try/catch`, validates every record shape, restores seed defaults on corruption or unsupported versions, and displays a dismissible warning banner.
