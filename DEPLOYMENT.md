# ExamFlow — Deployment Guide (Vercel & GitHub)

## 1. Prerequisites

- Node.js 18+ (tested with Node v22.16.0)
- npm 9+
- Git
- GitHub account & Vercel account (optional CLI: `gh` and `vercel`)

## 2. Pre-Deployment Verification Checklist

Run the full quality gate locally before pushing or deploying:

```bash
npm install
npm run lint
npm run test
npm run test:coverage
npm run build
npm run preview
```

Confirm:
- `npm run lint` exits with 0 errors.
- `npm run test:coverage` passes all unit and integration suites.
- `npm run build` outputs optimized bundles to `dist/`.
- Direct navigation/refresh on nested routes works under SPA fallback.

## 3. Vercel Configuration (`vercel.json`)

`vercel.json` is preconfigured in the project root:

- **SPA Route Rewrites**: Routes all paths (`/(.*)`) to `/index.html` so direct navigation or browser refresh on `/dashboard`, `/exams`, `/admin`, or `/results/:id` works without 404 errors.
- **Security Headers**: Adds `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin`.
- **Asset Caching**: Sets immutable long-lived caching headers on `/assets/(.*)`.

## 4. Deploying via Vercel Web Dashboard

1. Push this repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: complete ExamFlow online examination platform"
   git branch -M main
   git remote add origin https://github.com/<your-username>/examflow.git
   git push -u origin main
   ```
2. Sign in at [vercel.com](https://vercel.com) and click **Add New Project**.
3. Import the `examflow` GitHub repository.
4. Confirm build settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Click **Deploy**.

## 5. Deploying via Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

## 6. Post-Deployment Smoke Verification

After deployment, verify on the live URL:
1. Landing page loads cleanly with zero console errors or 404 assets.
2. Refreshing `/exams` or `/dashboard` resolves via SPA rewrite.
3. Demo Student login, exam start, browser refresh recovery, auto/manual submit, and results calculation work.
4. Demo Administrator CRUD persists changes locally.
5. Mobile viewport (`375px`) displays without horizontal overflow.
