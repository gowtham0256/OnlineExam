# ExamFlow — Online Examination & Assessment Platform

ExamFlow is a production-quality, frontend-only **Online Examination & Assessment Platform** built with **React 19**, **React Router DOM v7**, **Context API**, **useReducer**, and **Vite**. Designed to resemble a modern commercial assessment SaaS, it delivers timed examinations, resilient browser-refresh recovery, dynamic scoring with configurable negative marking, question-by-question answer review, CSV history export, SVG analytics, and a simulated administrator authoring console.

> **Portfolio Disclaimer**: ExamFlow is a frontend portfolio application designed to demonstrate advanced React state architecture, timer engineering, accessibility, and automated testing. Authentication, route protection, and client-side `localStorage`/`sessionStorage` persistence are **simulated in the browser** and must not be used for high-stakes or proctored academic assessments.

---

## Problem Statement

Traditional tutorial-level quiz apps lose user progress on refresh, rely on drifting `setInterval` counters, lack negative marking or multi-select rules, and break when questions or exams are edited later. ExamFlow solves these challenges on the frontend using:

- **Absolute-deadline timing** (`deadlineMs`) that survives page reloads, tab switches, and browser restarts.
- **Immutable exam & question snapshots** (`structuredClone`) captured when an attempt starts so historical results remain accurate even if an administrator edits or deletes an assessment later.
- **Versioned storage envelopes** (`schemaVersion: 1`) with automatic malformed-JSON recovery and duplicate-submission locks.

---

## Key Features

- **14 Complete Application Pages**: Landing Page, Demo Auth (Login/Register), Student Dashboard, Examination Catalog, Examination Instructions, Live Exam Interface, Results Report, Answer Review, Examination History, Performance Analytics, Administrator Console, Profile & Settings, and dedicated Error Pages (`404`, `Invalid Exam`, `Unauthorized`).
- **105 Verified Seed Questions**: 15+ curated questions across each of **7 categories** (`HTML`, `CSS`, `JavaScript`, `React.js`, `SQL`, `Logical Reasoning`, `Quantitative Aptitude`) with single-choice and multiple-answer support plus detailed explanations.
- **Live Examination Workspace**:
  - `HH:MM:SS` countdown timer with warning/critical thresholds and `visibilitychange` + `focus` resynchronization.
  - 5-state accessible Question Palette (`Not Visited`, `Visited Unanswered`, `Answered`, `Marked for Review`, `Answered & Marked`) with non-color indicators and screen-reader labels.
  - Auto-save on every selection, Clear Response, Mark for Review, Fullscreen toggle, optional tab-switch warnings, and cross-tab conflict detection via `BroadcastChannel`.
  - Automatic submission on timer expiration and duplicate-submission prevention.
- **Dynamic Scoring & Printable Reports**: Configurable positive/negative marks, exact & partial multiple-answer modes, topic-wise breakdowns, and `@media print` report styling.
- **Analytics & CSV Export**: Pure SVG Trend, Bar, and Donut charts, strongest/weakest subject identification, personalized study suggestions, and formula-safe RFC 4180 CSV export.
- **Administrator Console**: Full CRUD for examinations and questions, publish/unpublish toggling, preview modal, and confirmation dialogs before destructive actions.
- **Light & Dark Themes + Accessibility**: WCAG-minded keyboard navigation, modal focus trapping, reduced-motion support, and responsive layouts verified from `320px` to `1920px`.

---

## Technology Stack

- **Core**: HTML5, CSS3 (Custom Properties, Grid, Flexbox), JavaScript ES6+
- **Framework & Routing**: React 19 (Functional Components + Hooks), React Router DOM v7
- **State & Storage**: Context API, `useReducer`, `localStorage`, `sessionStorage`, `BroadcastChannel`
- **Build & Tooling**: Vite 7, ESLint 9
- **Visualizations**: Native responsive SVG charts
- **Testing**: Vitest, React Testing Library, `@vitest/coverage-v8`, Playwright

---

## Application Screenshots

### Landing Page (Light Theme)
![Landing Page](docs/screenshots/01-landing-light.png)

### Student Dashboard
![Student Dashboard](docs/screenshots/02-student-dashboard.png)

### Live Examination Interface & Question Palette
![Examination Interface](docs/screenshots/03-exam-interface.png)

### Examination Result Report
![Examination Results](docs/screenshots/04-exam-results.png)

### Performance Analytics Dashboard
![Performance Analytics](docs/screenshots/05-analytics-dashboard.png)

### Administrator Console (Dark Theme)
![Administrator Console Dark](docs/screenshots/06-admin-dark.png)

### Mobile Dashboard (375px)
![Mobile Dashboard](docs/screenshots/07-mobile-dashboard.png)

---

## Application Architecture & Folder Structure

```text
examflow/
├── docs/screenshots/       # Verified UI screenshots
├── e2e/                    # Playwright E2E test suites
├── public/                 # Favicon & static assets
├── scripts/                # E2E runner, viewport check, and Lighthouse audit scripts
├── src/
│   ├── components/
│   │   ├── analytics/      # SVG TrendLineChart, HorizontalBarChart, PassFailDonutChart
│   │   ├── common/         # Button, Input, Select, SearchBar, Modal, Toast, Pagination, DataTable, EmptyState, ErrorBoundary, Skeleton, ThemeToggle, Tooltip, Icons
│   │   ├── dashboard/      # StatCard
│   │   ├── examination/    # ExamCard, ExamTimer, ProgressBar, QuestionCard, QuestionPalette
│   │   └── layout/         # Navbar, Sidebar, AppLayout
│   ├── context/            # AuthContext, ExamDataContext, ThemeContext, ToastContext
│   ├── data/               # 7 question category files (105 questions) & 8 seed exams
│   ├── hooks/              # useExamSession, useExamTimer, usePagination, useDebounce, useLocalStorage, useTheme
│   ├── pages/              # 14 lazy-loaded route pages
│   ├── routes/             # ProtectedRoute
│   ├── services/           # Versioned storageService with validation & recovery
│   ├── styles/             # Design tokens, global layout, component & exam workspace styles
│   ├── tests/              # Vitest unit & integration tests
│   └── utils/              # Scoring, timer, validation, analytics, CSV, navigation helpers
├── ARCHITECTURE.md
├── DEPLOYMENT.md
├── EDGE_CASES.md
├── INTERVIEW_GUIDE.md
├── TEST_REPORT.md
├── package.json
├── vite.config.js
└── vercel.json
```

---

## Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Run ESLint
npm run lint

# 4. Run Vitest unit & integration tests with coverage
npm run test:coverage

# 5. Build production bundle & run Playwright E2E tests
npm run build
npm run test:e2e
```

---

## Demo Profile Instructions

Navigate to `/auth` (or click **Demo Sign In**):

- **Demo Student (`student@examflow.demo`)**: One-click **Continue as Demo Student** button opens the Student Dashboard, Examination Catalog, Live Exam Interface, History, and Analytics.
- **Demo Administrator (`admin@examflow.demo`)**: One-click **Continue as Demo Admin** button grants access to the Administrator Console (`/admin`) to create/edit/delete/publish examinations and author questions.
- **Custom Demo Registration**: Switch to the **Demo Register** tab to create a new simulated student or administrator profile with `Remember me` (`localStorage`) or session-only (`sessionStorage`) persistence.

---

## Examination Workflow, Scoring & Timer Persistence

1. **Workflow**: Browse Exams -> View Instructions & Acknowledge Rules -> Start Exam (creates immutable snapshot & absolute `deadlineMs`) -> Answer / Mark for Review -> Submit (manual or automatic timeout) -> Result Report & Answer Review -> History & Analytics.
2. **Scoring Formula**:
   - Unanswered question = `0` marks (never penalized).
   - Correct single-choice or exact multiple-answer match = `+marks`.
   - Incorrect answer = `-negativeMarks` (where configured).
   - Optional `partial` multi-answer rule awards proportional positive marks when only correct options are selected, or `-negativeMarks` if any incorrect option is included.
   - `totalScore` and `percentage` are rounded to 2 decimal places (`roundScore`). `percentage` is clamped to `[0, 100]`, with division-by-zero protection when `maxMarks === 0`. Passing requires `percentage >= passingPercentage`.
3. **Timer Persistence**: Remaining time is computed dynamically on every tick and on `visibilitychange` / `focus` events as `Math.ceil((deadlineMs - Date.now()) / 1000)`, clamped to `[0, durationSeconds]` to mitigate backward clock skew.

---

## Documentation Index

- [ARCHITECTURE.md](ARCHITECTURE.md) — Contexts, reducer design, snapshot model, and code splitting
- [EDGE_CASES.md](EDGE_CASES.md) — Complete edge-case matrix and expected behaviors
- [TEST_REPORT.md](TEST_REPORT.md) — Automated test results, coverage metrics, and Lighthouse scores
- [DEPLOYMENT.md](DEPLOYMENT.md) — Vercel & GitHub deployment guide
- [INTERVIEW_GUIDE.md](INTERVIEW_GUIDE.md) — Beginner-friendly walkthrough of technical decisions

---

## Known Limitations & Future Improvements

- **Known Limitations**: Client-side storage and simulated auth cannot prevent a user from inspecting answers or modifying `localStorage` via DevTools; system clocks moved far forward expire timers immediately.
- **Future Improvements**: Backend API with JWT auth, server-authoritative timers and grading, timed section breaks, and randomized question/option shuffling per candidate.
