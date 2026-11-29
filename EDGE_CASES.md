# ExamFlow — Edge Cases & Validation Matrix

This document details how ExamFlow handles edge cases across timing, navigation, scoring, storage, forms, and UI/accessibility.

## 1. Examination & Timer Edge Cases

| Scenario | Expected Behavior | Implementation |
| --- | --- | --- |
| Examination has 0 questions | Prevent starting exam; display clear error state | Checked in `ExamInstructionsPage.jsx` -> renders `InvalidExamPage` |
| Invalid examination ID | Graceful error screen with recovery links | Checked in `ExamInstructionsPage.jsx` -> renders `InvalidExamPage` |
| Duration is 0 or negative | Prevent start; `computeDeadlineMs` clamps to 0 | Checked in `validateExamForm` and `ExamInstructionsPage.jsx` |
| Browser refresh / close & reopen | Active attempt, answers, review flags, current index, and original `deadlineMs` restore seamlessly | Persisted on every reducer action in `examflow_v1_active_attempt` |
| Timer expires while tab is inactive | `visibilitychange` / `focus` triggers immediate resync and auto-submission | `useExamTimer.js` listens to `visibilitychange` and `focus` |
| Timer expires during confirmation modal | Auto-submit closes modal, records submission once, navigates to result | `handleSubmitted` closes modal; `submitLockRef` prevents duplicates |
| Manual submit + timeout / double click | Only one submission record created | `submitLockRef.current` in `useExamSession.js` + `appendSubmissionUnique` |
| Exam reopened after submission | Shows "No Active Examination Session" with link to latest result or retake instructions | Handled in `ExamTakePage.jsx` |
| Exam edited/deleted during active attempt | Active attempt and past results stay intact | `structuredClone` snapshots stored inside attempt & submission |
| Multiple tabs open same active attempt | Banner warns user of concurrent tab | `BroadcastChannel` + `examflow_v1_tab_lock` storage event |
| System clock adjusted backwards | Remaining seconds clamped to `[0, durationSeconds]` | `calculateRemainingSeconds` in `src/utils/timer.js` |
| User leaves fullscreen or switches tabs | Fullscreen state updates; optional warning toast & counter increment | `fullscreenchange` + `visibilitychange` in `useExamSession.js` |

> **Security Limitation Notice**: Because ExamFlow is a frontend-only application, a user who edits browser storage or system clocks far forward/backward cannot be prevented from tampering with local state as a server-proctored engine would.

## 2. Question Navigation Edge Cases

- **Previous on Q1 / Next on Last**: Buttons disable cleanly and `clampQuestionIndex` keeps index within `[0, totalQuestions - 1]`.
- **Invalid question index**: `GO_TO_QUESTION` clamps any negative or out-of-range index.
- **Changing / Clearing answer**: `SELECT_ANSWER` replaces single-choice or toggles multi-choice; `CLEAR_ANSWER` removes entry and updates palette status.
- **Mark / Unmark review**: `TOGGLE_REVIEW` preserves selected answers and switches between `review` (purple) and `answered-review` (purple + green dot).
- **Missing options**: `QuestionCard` displays an accessible warning alert instead of crashing.
- **Duplicate question IDs**: `getExamQuestions` deduplicates `questionIds` via a `Set`.

## 3. Scoring Edge Cases

- **All correct / all incorrect / all unanswered / partial**: Verified in `src/tests/scoring.test.js`.
- **Negative marking**: Deducts `negativeMarks` for wrong answers only; unanswered questions always score `0`. Raw percentage can be negative internally while displayed percentage is clamped to `[0, 100]`.
- **Multiple-answer questions**: Supports both `exact` (all-or-nothing) and `partial` (proportional positive marks if no wrong option selected).
- **Zero maximum marks / division by zero**: When `maxMarks <= 0`, `percentage = 0` and `passed = (passingPercentage === 0)`.
- **Exact passing threshold**: Uses `>= passingPercentage` after 2-decimal rounding (`roundScore`).
- **Invalid option IDs**: `evaluateQuestion` filters selections against valid option IDs in the question snapshot.

## 4. Data & Storage Edge Cases

- **Empty or corrupted JSON in `localStorage`**: `safeReadStorage` and `loadValidatedCollection` catch `JSON.parse` errors, restore seed data, and display a dismissible warning banner.
- **Unsupported schema version**: Any payload whose `schemaVersion !== 1` triggers safe recovery.
- **QuotaExceededError / blocked storage**: `safeWriteStorage` catches storage exceptions without crashing and surfaces a toast/warning.
- **Duplicate IDs / duplicate submissions**: Filtered by `Set` on load and rejected by `appendSubmissionUnique`.

## 5. Form, Input & UI Edge Cases

- **Whitespace-only, invalid email, extreme lengths, negative/out-of-bounds numbers, duplicate titles**: Enforced in `src/utils/validation.js`.
- **XSS / HTML-like text**: Rendered strictly via JSX text interpolation (zero `dangerouslySetInnerHTML`), and CSV export neutralizes spreadsheet formula prefixes (`=`, `+`, `-`, `@`).
- **Empty search / empty history / pagination after deletion**: `usePagination` automatically clamps `currentPage` to `totalPages`; `EmptyState` provides clear reset actions.
- **Mobile overflow (320px+)**: `overflow-x: hidden`, `min-width: 0` on flex/grid children, scrollable tables via `.table-scroll`.
