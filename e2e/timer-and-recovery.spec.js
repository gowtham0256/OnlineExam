import { expect, test } from '@playwright/test';

test.describe('Timer Expiry, Corrupted Storage, and Cross-Tab Behavior', () => {
  test('9. Automatic submission when countdown expires', async ({ page }) => {
    await page.goto('/auth');
    await page.getByTestId('demo-student-login').click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto('/exams/exam-frontend-sprint/instructions');
    await page.getByTestId('acknowledge-checkbox').check();
    await page.getByTestId('start-exam-btn').click();
    await expect(page).toHaveURL(/\/exam\/exam-frontend-sprint\/take/);

    // Set active attempt deadline to 1.5 seconds from now to verify real timer auto-submit
    await page.evaluate(() => {
      const raw = localStorage.getItem('examflow_v1_active_attempt');
      const parsed = JSON.parse(raw);
      parsed.attempt.deadlineMs = Date.now() + 1500;
      localStorage.setItem('examflow_v1_active_attempt', JSON.stringify(parsed));
    });

    await page.reload();
    await expect(page).toHaveURL(/\/results\/sub_/, { timeout: 10000 });
    await expect(page.getByText(/Auto-submitted on timeout/i)).toBeVisible();
  });

  test('22. Corrupted localStorage recovers gracefully without crashing', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('examflow_v1_exams', '{corrupted-json');
      localStorage.setItem('examflow_v1_active_attempt', 'bad-attempt');
    });

    await page.goto('/auth');
    await page.getByTestId('demo-student-login').click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(
      page.getByText(/Corrupted examination data was detected/i)
    ).toBeVisible();
  });

  test('23. Cross-tab examination behavior displays conflict alert', async ({ context }) => {
    const page1 = await context.newPage();
    await page1.goto('/auth');
    await page1.getByTestId('demo-student-login').click();
    await page1.goto('/exams/exam-frontend-sprint/instructions');
    await page1.getByTestId('acknowledge-checkbox').check();
    await page1.getByTestId('start-exam-btn').click();
    await expect(page1).toHaveURL(/\/exam\/exam-frontend-sprint\/take/);

    const page2 = await context.newPage();
    await page2.goto('/exam/exam-frontend-sprint/take');
    await expect(page1.getByText(/Multiple Tabs Detected/i)).toBeVisible({ timeout: 5000 });
    await page2.close();
  });
});
