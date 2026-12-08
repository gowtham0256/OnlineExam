# ExamFlow — Interview Preparation Guide

This guide explains how ExamFlow works under the hood, mapped directly to the project's files so you can explain every design decision clearly in technical interviews.

## 1. Why React Was Used

ExamFlow has complex, interactive UI state across a multi-step examination flow—live option selection, a synchronized question palette, modal dialogs, theme switching, and dynamic filtering. React's component model lets us separate presentation components (`QuestionCard`, `QuestionPalette`, `ExamTimer`) from business logic (`scoring.js`, `timer.js`, `examNavigation.js`) while keeping DOM updates predictable.

## 2. Component Architecture

- **`src/components/common/`**: Reusable primitives (`Button`, `Input`, `Select`, `SearchBar`, `Modal`, `DataTable`, `Pagination`, `EmptyState`, `ErrorBoundary`, `ThemeToggle`, `Toast`).
- **`src/components/examination/`**: Assessment-specific UI (`ExamCard`, `ExamTimer`, `ProgressBar`, `QuestionCard`, `QuestionPalette`).
- **`src/components/layout/`**: Shared shell (`Navbar` for public landing, `Sidebar` + `AppLayout` for authenticated portal pages).
- **`src/pages/`**: 14 route-level views loaded lazily with `React.lazy()` and `Suspense` in `src/App.jsx` so initial bundle size stays small.

## 3. State Management (`useState`, `useReducer`, Context API)

- **`useState`**: Used for localized UI state such as search text (`ExamListingPage`), form inputs and errors (`AuthPage`, `AdminDashboardPage`), and modal/drawer visibility (`ExamTakePage`).
- **`useReducer`** (`examReducer` in `src/hooks/useExamSession.js`): Manages live exam state (`SELECT_ANSWER`, `CLEAR_ANSWER`, `TOGGLE_REVIEW`, `GO_TO_QUESTION`, `NEXT_QUESTION`, `PREV_QUESTION`, `RECORD_TAB_SWITCH`). Keeping these transitions inside a pure reducer makes every edge case deterministic and unit-testable.
- **Context API**:
  - `AuthContext`: Current simulated user profile, login/register/logout, and profile name updates.
  - `ExamDataContext`: Examinations, 105-question bank, active attempt, submissions, and admin CRUD actions.
  - `ThemeContext`: Light/dark theme and exam preferences (`reducedMotion`, `tabSwitchWarnings`, `preferFullscreen`).
  - `ToastContext`: Non-blocking status notifications.

## 4. `useEffect` and Resource Cleanup

`useEffect` handles side effects that synchronize React with browser APIs:
- `useExamTimer.js`: Starts a `500ms` interval and registers `focus` and `visibilitychange` listeners, returning a cleanup function that clears the interval and removes both listeners on unmount.
- `useExamSession.js`: Registers `BroadcastChannel` (`examflow_session_sync`), `storage` event listeners for cross-tab detection, and `fullscreenchange` / `visibilitychange` listeners, cleaning up all subscriptions when the exam ends or unmounts.
- `Modal.jsx`: Attaches a `keydown` listener for `Escape` and `Tab` focus trapping, then restores focus to the trigger element on close.

## 5. React Router (`src/App.jsx` & `src/routes/ProtectedRoute.jsx`)

- `BrowserRouter` and `Routes` map public routes (`/`, `/auth`, `/unauthorized`), layout-wrapped portal routes (`/dashboard`, `/exams`, `/exams/:examId/instructions`, `/results/:submissionId`, `/results/:submissionId/review`, `/history`, `/analytics`, `/settings`, `/admin`), and the distraction-free exam route (`/exam/:examId/take`).
- `ProtectedRoute` redirects unauthenticated visitors to `/auth` (saving the intended path in router state) and blocks non-admin users from `/admin` by redirecting to `/unauthorized`.

## 6. Timer Implementation & Refresh Recovery

- When an exam starts (`ExamInstructionsPage.jsx`), ExamFlow stores `startedAtMs` and an absolute `deadlineMs = startedAtMs + durationSeconds * 1000`.
- Instead of decrementing a counter every second (which drifts in throttled tabs and resets on refresh), `useExamTimer` computes `Math.ceil((deadlineMs - Date.now()) / 1000)` against `deadlineMs`.
- `calculateRemainingSeconds` (`src/utils/timer.js`) clamps the value to `[0, maxDurationSeconds]` so rolling the system clock backward cannot grant extra time.
- Returning from a background tab fires `visibilitychange`/`focus`, immediately resyncing the timer and auto-submitting if expired.

## 7. `localStorage` Persistence & Safety (`src/services/storageService.js`)

- All stored collections use versioned envelopes (`{ schemaVersion: 1, updatedAt, items }`).
- `safeReadStorage` and `loadValidatedCollection` wrap `JSON.parse` in `try/catch`, validate item shapes (`isValidExamRecord`, `isValidQuestionRecord`, `isValidAttemptSnapshot`), and restore defaults if JSON is malformed or schema versions mismatch.
- `safeWriteStorage` catches `QuotaExceededError` so the UI never crashes if storage is full or restricted.
- `appendSubmissionUnique` checks `id` and `attemptId` uniqueness, paired with `submitLockRef` in `useExamSession` to guarantee a submission is never recorded twice.

## 8. Examination Scoring (`src/utils/scoring.js`)

- Unanswered questions score `0` (no negative penalty).
- Single-choice exact match awards `+marks`; wrong choice deducts `-negativeMarks`.
- Multiple-select supports `exact` (all-or-nothing) and `partial` (proportional positive marks when no wrong option is chosen).
- Total score is rounded to 2 decimal places (`roundScore`). Percentage handles `maxMarks <= 0` safely to avoid division by zero and clamps to `[0, 100]`.

## 9. Form Validation (`src/utils/validation.js`)

- `validateAuthForm`, `validateExamForm`, and `validateQuestionForm` check required fields, whitespace-only strings, email syntax, numeric ranges (`durationMinutes` 1–360, `passingPercentage` 0–100, `negativeMarks <= marks`), duplicate exam titles, distinct question options, and valid correct option IDs before saving.
- User inputs are rendered strictly via JSX text interpolation (no `dangerouslySetInnerHTML`), and CSV exports neutralize leading formula characters (`=`, `+`, `-`, `@`).

## 10. Responsive Design & Error Handling

- **Responsive Design**: Mobile-first CSS Grid/Flexbox layouts (`tokens.css`, `global.css`, `components.css`, `exam.css`) adapt from `320px` to `1920px`. On viewports under `960px`, the desktop side Question Palette switches to a slide-over drawer toggled from the exam header.
- **Error Handling**: `ErrorBoundary` catches unexpected rendering errors; `NotFoundPage`, `InvalidExamPage`, and `UnauthorizedPage` handle invalid routes, missing/empty exams, and simulated role blocks with clear recovery links.
