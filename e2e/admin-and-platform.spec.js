import { expect, test } from '@playwright/test';

test.describe('Admin CRUD, Routes, Theme Persistence, and Responsive Layout', () => {
  test('15-17. Administrator signs in via form, creates exam, edits question, and deletes exam', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('button', { name: /Demo Admin/i })).toHaveCount(0);
    await expect(page.getByText('admin@examflow.demo')).toHaveCount(0);

    await page.getByLabel(/Email Address/i).fill('admin@examflow.demo');
    await page.getByLabel(/Demo Access Code/i).fill('demo1234');
    await page.getByRole('button', { name: /^Sign In$/i }).click();
    await expect(page).toHaveURL(/\/admin/);

    // 15. Create examination
    await page.getByTestId('admin-create-exam-btn').click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel(/Examination Title/i).fill('Playwright E2E Assessment');
    await dialog.getByLabel(/Description/i).fill('End-to-end automated assessment verification.');
    await dialog.getByTestId('save-exam-btn').click();
    await expect(page.getByText('Playwright E2E Assessment')).toBeVisible();

    // 16. Edit question
    await page.getByRole('tab', { name: /Question Bank/i }).click();
    const firstRow = page.locator('tbody tr').first();
    await firstRow.getByRole('button', { name: /^Edit$/i }).click();
    const qDialog = page.getByRole('dialog');
    await qDialog.getByLabel(/Topic/i).fill('Updated E2E Topic');
    await qDialog.getByTestId('save-question-btn').click();
    await expect(page.getByText(/Updated E2E Topic/i).first()).toBeVisible();

    // 17. Delete examination
    await page.getByRole('tab', { name: /Examinations/i }).click();
    const examRow = page.locator('tbody tr', { hasText: 'Playwright E2E Assessment' });
    await examRow.getByRole('button', { name: /^Delete$/i }).click();
    await page.getByTestId('confirm-delete-btn').click();
    await expect(page.getByText('Playwright E2E Assessment')).not.toBeVisible();
  });

  test('18. Login route, register route, invalid route, and unauthorized admin route handling', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('banner').getByRole('link', { name: /^Login$/i }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.getByLabel(/Email Address/i).fill('student@examflow.demo');
    await page.getByLabel(/Demo Access Code/i).fill('demo1234');
    await page.getByRole('button', { name: /^Sign In$/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/unauthorized/);
    await expect(page.getByText(/Administrator Role Required/i)).toBeVisible();

    await page.goto('/register');
    await expect(page.getByText(/Create Demo Profile/i)).toBeVisible();
    await expect(page.getByLabel(/^Role$/i)).toHaveCount(0);

    await page.goto('/this-route-does-not-exist');
    await expect(page.getByText(/404 • PAGE NOT FOUND/i)).toBeVisible();
  });

  test('19-20. Mobile responsiveness (320px/375px), mobile exam palette drawer, and dark mode persistence', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasHorizontalOverflow).toBe(false);

    // 20. Toggle dark mode and verify persistence across reload
    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // Mobile exam palette drawer check at 375px
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/auth');
    await page.getByTestId('demo-student-login').click();
    await page.goto('/exams/exam-frontend-sprint/instructions');
    await page.getByTestId('acknowledge-checkbox').check();
    await page.getByTestId('start-exam-btn').click();
    await expect(page).toHaveURL(/\/exam\/exam-frontend-sprint\/take/);

    await page.getByRole('button', { name: /Open question palette/i }).click();
    const drawer = page.getByRole('dialog', { name: /Question palette drawer/i });
    await expect(drawer).toBeVisible();
    await drawer.getByRole('button', { name: /Question 4:/i }).click();
    await expect(page.getByText(/Question 4 of 8/i)).toBeVisible();
  });
});
