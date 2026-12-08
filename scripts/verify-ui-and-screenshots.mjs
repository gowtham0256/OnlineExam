import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from '@playwright/test';

const PORT = 4174;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const SCREENSHOT_DIR = path.resolve('docs/screenshots');
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      http
        .get(url, (res) => {
          res.resume();
          resolve();
        })
        .on('error', () => {
          if (Date.now() - start > timeoutMs) reject(new Error('Preview server timeout'));
          else setTimeout(attempt, 250);
        });
    };
    attempt();
  });
}

const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(PORT)],
  { stdio: 'ignore' }
);

const widths = [320, 375, 425, 768, 1024, 1440, 1920];
const consoleErrors = [];
const failedRequests = [];
const overflowResults = [];

try {
  await waitForServer(BASE_URL);
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().includes('favicon')) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  // 1. Landing Page screenshot & responsive check
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01-landing-light.png'), fullPage: false });

  // Verify all 7 widths on landing
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: 800 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    overflowResults.push({ page: 'Landing', width: w, overflow });
  }

  // 2. Demo Student Login -> Dashboard -> Exam Flow -> Results -> Analytics
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/auth`, { waitUntil: 'networkidle' });
  await page.getByTestId('demo-student-login').click();
  await page.waitForURL(/\/dashboard/);
  await page.waitForTimeout(300);

  // Start and submit an exam so dashboard & analytics have real data
  await page.goto(`${BASE_URL}/exams/exam-frontend-sprint/instructions`, { waitUntil: 'networkidle' });
  await page.getByTestId('acknowledge-checkbox').check();
  await page.getByTestId('start-exam-btn').click();
  await page.waitForURL(/\/exam\/.*\/take/);
  await page.getByRole('radio', { name: /<article>/i }).click();
  await page.getByTestId('save-next-btn').click();
  await page.getByRole('radio', { name: /binds the label/i }).click();
  await page.getByRole('button', { name: /Mark for Review/i }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03-exam-interface.png'), fullPage: false });

  await page.getByTestId('open-submit-modal-btn').click();
  await page.getByTestId('confirm-submit-btn').click();
  await page.waitForURL(/\/results\/sub_/);
  await page.waitForTimeout(300);
  const dismissToastBtn = page.getByRole('button', { name: /Dismiss notification/i });
  if (await dismissToastBtn.count()) await dismissToastBtn.first().click();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04-exam-results.png'), fullPage: false });

  await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02-student-dashboard.png'), fullPage: false });

  await page.goto(`${BASE_URL}/analytics`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05-analytics-dashboard.png'), fullPage: false });

  // Mobile 375px check on dashboard
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle' });
  const dashMobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  overflowResults.push({ page: 'Dashboard', width: 375, overflow: dashMobileOverflow });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07-mobile-dashboard.png'), fullPage: false });

  // Check all 7 widths on ExamTake / Listing
  await page.goto(`${BASE_URL}/exams`, { waitUntil: 'networkidle' });
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: 800 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    overflowResults.push({ page: 'ExamsCatalog', width: w, overflow });
  }

  // 3. Admin Console screenshot in dark mode
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  await page.getByLabel(/Email Address/i).fill('admin@examflow.demo');
  await page.getByLabel(/Demo Access Code/i).fill('demo1234');
  await page.getByRole('button', { name: /^Sign In$/i }).click();
  await page.waitForURL(/\/admin/);
  await page.getByRole('button', { name: /Switch to dark theme/i }).click();
  await page.waitForTimeout(300);
  const adminToastBtn = page.getByRole('button', { name: /Dismiss notification/i });
  if (await adminToastBtn.count()) await adminToastBtn.first().click();
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06-admin-dark.png'), fullPage: false });

  await browser.close();

  const anyOverflow = overflowResults.some((r) => r.overflow);
  process.stdout.write(
    JSON.stringify({ overflowResults, anyOverflow, consoleErrors, failedRequests }, null, 2) + '\n'
  );
  if (anyOverflow || consoleErrors.length > 0 || failedRequests.length > 0) {
    process.exitCode = 1;
  }
} finally {
  server.kill('SIGTERM');
  setTimeout(() => process.exit(process.exitCode || 0), 150);
}
