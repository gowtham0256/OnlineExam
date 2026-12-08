# ExamFlow

ExamFlow is a client-side online examination and assessment application built with React, React Router, Context API, and Vite. It provides timed practice tests across web development and aptitude subjects with browser refresh recovery, configurable negative marking, answer explanations, attempt history export, and an examination management console.

> **Scope Note**: ExamFlow runs entirely in the browser using `localStorage` and `sessionStorage`. User profiles, route guards, and timing persistence are simulated on the client for portfolio demonstration and are not intended for proctored or high-stakes grading.

---

## Problem Being Solved

Basic quiz apps often lose answers on page reload, rely on React state timers that reset or drift in background tabs, and break historical scorecards if a question is edited later. ExamFlow addresses these issues by:

- Persisting an absolute `deadlineMs` timestamp so the countdown calculates remaining seconds from `Date.now()` across page refreshes and tab switches.
- Deep-cloning (`structuredClone`) the examination configuration and questions into each attempt and submission record so later administrator edits never alter past results.
- Validating every persisted collection under a versioned schema (`schemaVersion: 1`) and restoring seed defaults if stored JSON is corrupted.

---

## Features

- **Landing & Demo Portal**: Interactive question preview, subject directory, and one-click Demo Student / Demo Administrator profiles.
- **Assessment Catalog**: Search (debounced), subject/difficulty/duration filters, sorting, and pagination across 8 seed assessments and 105 reviewed questions (15 per subject across HTML, CSS, JavaScript, React.js, SQL, Logical Reasoning, and Quantitative Aptitude).
- **Examination Instructions**: Document-style rule summary, negative-marking details, and mandatory acknowledgement checkbox before launch.
- **Computer-Based Examination Interface**:
  - `HH:MM:SS` countdown timer with warning/critical states and `visibilitychange` + `focus` resync.
  - Single-choice and multiple-select questions with `Clear Response`, `Mark for Review`, `Previous`, and `Save & Next`.
  - Desktop right-hand Question Palette and accessible mobile Question Palette drawer with 5 status states (`Not Visited`, `Unanswered`, `Answered`, `Marked for Review`, `Answered & Marked`).
  - Automatic submission when time expires, duplicate-submission lock, optional tab-switch warning, and cross-tab conflict detection via `BroadcastChannel`.
- **Results, Answer Review, History & Analytics**: Dynamic scoring, printable scorecard (`@media print`), filterable question explanations, RFC 4180 CSV export, and SVG trend/bar charts.
- **Administrator Console**: Create, edit, preview, publish/unpublish, and delete examinations and questions with confirmation dialogs.
- **Theme & Accessibility**: Light and dark themes, keyboard-accessible modals, visible focus rings, reduced-motion support, and responsive layouts tested from `320px` to `1920px`.

---

## Technology Stack

- **Frontend**: HTML5, CSS3 (Custom Properties, Flexbox, Grid), JavaScript ES6+
- **Libraries**: React 19, React Router DOM v7
- **State & Storage**: Context API, `useReducer`, `localStorage`, `sessionStorage`, `BroadcastChannel`
- **Tooling & Testing**: Vite 7, ESLint 9, Vitest, React Testing Library, Playwright

---

## Folder Structure

```text
examflow/
├── docs/screenshots/       # Before and after screenshots
├── e2e/                    # Playwright end-to-end tests
├── public/                 # Static favicon
├── scripts/                # E2E runner, viewport check, and Lighthouse audit scripts
├── src/
│   ├── components/
│   │   ├── analytics/      # SVG TrendLineChart, HorizontalBarChart, PassFailDonutChart
│   │   ├── common/         # Button, Input, Select, SearchBar, Modal, Toast, Pagination, DataTable, EmptyState, ErrorBoundary, Skeleton, ThemeToggle, Icons
│   │   ├── dashboard/      # StatCard
│   │   ├── examination/    # ExamCard, ExamTimer, ProgressBar, QuestionCard, QuestionPalette
│   │   └── layout/         # Navbar, Sidebar, AppLayout
│   ├── context/            # AuthContext, ExamDataContext, ThemeContext, ToastContext
│   ├── data/               # 7 question category files (105 questions) & 8 seed exams
│   ├── hooks/              # useExamSession (with examReducer), useExamTimer, usePagination, useDebounce
│   ├── pages/              # 14 lazy-loaded route pages
│   ├── routes/             # ProtectedRoute
│   ├── services/           # Versioned storageService with validation and recovery
│   ├── styles/             # tokens.css, global.css, components.css, exam.css
│   ├── tests/              # Vitest unit and integration test suites
│   └── utils/              # scoring.js, timer.js, validation.js, analytics.js, csv.js, examNavigation.js, constants.js, id.js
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

## Installation & Commands

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Lint source files
npm run lint

# Run unit and integration tests with coverage
npm run test:coverage

# Build production bundle
npm run build

# Run Playwright end-to-end tests (builds/previews dist)
npm run test:e2e
```

---

## Application Workflow

1. **Sign In**: Open `/auth` and select **Demo Student** (`student@examflow.demo`), **Demo Admin** (`admin@examflow.demo`), or register a simulated profile.
2. **Select Assessment**: Filter published examinations in `/exams` and open **View Instructions**.
3. **Start & Take Exam**: Acknowledge rules to create an active attempt snapshot with an absolute deadline (`deadlineMs`). Responses auto-save on every click.
4. **Submit & Review**: Submit manually via the confirmation modal or automatically on timeout, inspect the scored report and topic breakdown, filter answers in Answer Review, and export history as CSV.

---

## Screenshots

### Landing Page
![Landing Page](docs/screenshots/01-landing-light.png)

### Student Dashboard
![Student Dashboard](docs/screenshots/02-student-dashboard.png)

### Examination Interface
![Examination Interface](docs/screenshots/03-exam-interface.png)

### Result Report
![Examination Results](docs/screenshots/04-exam-results.png)

### Administrator Console (Dark Mode)
![Administrator Console Dark](docs/screenshots/06-admin-dark.png)

### Mobile Dashboard (375px)
![Mobile Dashboard](docs/screenshots/07-mobile-dashboard.png)

---

## Testing & Deployment

- **Vitest**: `npm run test:coverage` executes 9 test files (45 unit and integration tests) covering scoring, timer math, reducer transitions, validation, storage corruption recovery, analytics, CSV escaping, and seed bank integrity.
- **Playwright**: `npm run test:e2e` executes 7 Chromium E2E specs covering login, instructions, live exam navigation, refresh recovery, timeout auto-submission, duplicate submission prevention, admin CRUD, mobile palette drawer, dark mode persistence, and corrupted storage recovery.
- **Deployment**: Configured for static SPA hosting on Vercel via `vercel.json` (see [DEPLOYMENT.md](DEPLOYMENT.md)).

---

## Known Limitations

- Client-side `localStorage` and frontend route guards are not tamper-resistant; production high-stakes assessments require server-side authentication, answer keys, timers, and grading.
- System clocks set manually ahead of `deadlineMs` expire the local timer immediately; backward clock changes are clamped to the configured exam duration.
