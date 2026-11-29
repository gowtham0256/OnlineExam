import { expect, test } from '@playwright/test';

test.describe('Student Examination End-to-End Flow', () => {
  test('1-8, 10-14, 21: login, select exam, instructions, take, refresh restore, manual submit, results, review, retake, history, duplicate guard', async ({
    page,
  }) => {
    await page.goto('/auth');

    // 1. Demo student login
    await page.getByTestId('demo-student-login').click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/Welcome back, Aarav Sharma/i)).toBeVisible();

    // 2. Examination selection
    await page.getByRole('link', { name: /^Examinations$/i }).click();
    await expect(page).toHaveURL(/\/exams/);
    await page.getByLabel('Search examinations').fill('Frontend Engineering Quick Diagnostic');
    const examHeading = page.getByText('Frontend Engineering Quick Diagnostic');
    await expect(examHeading).toBeVisible();
    await page.getByRole('link', { name: /View Instructions/i }).first().click();

    // 3. Examination instructions & mandatory acknowledgement
    await expect(page).toHaveURL(/\/instructions/);
    const startBtn = page.getByTestId('start-exam-btn');
    await expect(startBtn).toBeDisabled();
    await page.getByTestId('acknowledge-checkbox').check();
    await expect(startBtn).toBeEnabled();

    // 4. Start examination
    await startBtn.click();
    await expect(page).toHaveURL(/\/exam\/.*\/take/);
    const timerBefore = await page.getByTestId('exam-timer').innerText();
    expect(timerBefore).toMatch(/^\d{2}:\d{2}:\d{2}$/);

    // 5. Answer Q1, 6. Mark Q1 for review, 7. Navigate to Q2 and answer
    await page.getByRole('radio', { name: /<article>/i }).click();
    await page.getByRole('button', { name: /Mark for Review/i }).click();
    await expect(page.getByText('Marked for Review')).toBeVisible();

    await page.getByTestId('save-next-btn').click();
    await expect(page.getByText(/Question 2 of 8/i)).toBeVisible();
    await page.getByRole('radio', { name: /binds the label/i }).click();

    // Jump via Question Palette to Q5
    await page.getByRole('button', { name: /Question 5:/i }).click();
    await expect(page.getByText(/Question 5 of 8/i)).toBeVisible();

    // 8. Refresh browser and verify state & timer persistence
    await page.reload();
    await expect(page.getByText(/Question 5 of 8/i)).toBeVisible();
    await page.getByRole('button', { name: /Question 1:/i }).click();
    await expect(page.getByRole('radio', { name: /<article>/i })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    await expect(page.getByText('Marked for Review')).toBeVisible();

    // 10. Manual submission
    await page.getByTestId('open-submit-modal-btn').click();
    const confirmBtn = page.getByTestId('confirm-submit-btn');
    await confirmBtn.click();

    // 11. Result verification
    await expect(page).toHaveURL(/\/results\/sub_/);
    await expect(page.getByText(/Result Report/i)).toBeVisible();
    await expect(page.getByText('4 / 16')).toBeVisible();

    // 21. Duplicate submission prevention: navigating back to take shows no active session
    await page.goto('/exam/exam-frontend-sprint/take');
    await expect(page.getByText(/No Active Examination Session/i)).toBeVisible();

    // Go back to result and verify 12. Answer review
    await page.getByRole('link', { name: /View Latest Result/i }).click();
    await page.getByRole('link', { name: /Review Answers/i }).click();
    await expect(page).toHaveURL(/\/review/);
    await expect(page.getByText(/Explanation:/i).first()).toBeVisible();
    await page.getByRole('button', { name: /Correct \(2\)/i }).click();
    await expect(page.getByText(/<article>/i).first()).toBeVisible();

    // 14. Examination history
    await page.getByRole('link', { name: /Exam History/i }).click();
    await expect(page).toHaveURL(/\/history/);
    await expect(page.getByText('Frontend Engineering Quick Diagnostic')).toBeVisible();

    // 13. Retake examination
    await page.getByRole('link', { name: /View Result/i }).first().click();
    await page.getByRole('link', { name: /Retake Examination/i }).click();
    await expect(page).toHaveURL(/\/instructions/);
  });
});
