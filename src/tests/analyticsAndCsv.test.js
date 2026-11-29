import { describe, expect, it } from 'vitest';
import { computeAnalyticsData, computeDashboardStats } from '../utils/analytics.js';
import { generateHistoryCsv } from '../utils/csv.js';

const mockSubmissions = [
  {
    id: 'sub-1',
    attemptId: 'att-1',
    submittedAt: '2026-02-01T10:00:00.000Z',
    timeTakenSeconds: 300,
    submissionReason: 'manual',
    examSnapshot: { id: 'e1', title: 'HTML Basics', category: 'HTML', difficulty: 'Beginner' },
    result: {
      totalScore: 8,
      maxMarks: 10,
      percentage: 80,
      passed: true,
      correctCount: 4,
      incorrectCount: 1,
      unansweredCount: 0,
      totalQuestions: 5,
      accuracy: 80,
    },
  },
  {
    id: 'sub-2',
    attemptId: 'att-2',
    submittedAt: '2026-02-02T10:00:00.000Z',
    timeTakenSeconds: 420,
    submissionReason: 'timeout',
    examSnapshot: { id: 'e2', title: '=EvilExam', category: 'SQL', difficulty: 'Intermediate' },
    result: {
      totalScore: 4,
      maxMarks: 10,
      percentage: 40,
      passed: false,
      correctCount: 2,
      incorrectCount: 2,
      unansweredCount: 1,
      totalQuestions: 5,
      accuracy: 50,
    },
  },
];

describe('analytics and CSV utilities', () => {
  it('handles empty submissions gracefully', () => {
    const dash = computeDashboardStats([], []);
    expect(dash.totalAttempted).toBe(0);
    expect(dash.averageScore).toBe(0);

    const analytics = computeAnalyticsData([]);
    expect(analytics.hasData).toBe(false);
    expect(analytics.strongestSubject).toBeNull();
  });

  it('computes dynamic dashboard and analytics metrics', () => {
    const dash = computeDashboardStats(mockSubmissions, []);
    expect(dash.totalAttempted).toBe(2);
    expect(dash.averageScore).toBe(60);
    expect(dash.highestScore).toBe(80);
    expect(dash.recommendedCategories[0]).toBe('SQL');

    const analytics = computeAnalyticsData(mockSubmissions);
    expect(analytics.hasData).toBe(true);
    expect(analytics.strongestSubject.subject).toBe('HTML');
    expect(analytics.weakestSubject.subject).toBe('SQL');
    expect(analytics.passCount).toBe(1);
    expect(analytics.failCount).toBe(1);
    expect(analytics.suggestions.length).toBeGreaterThan(0);
  });

  it('generates RFC 4180 CSV and neutralizes formula injection', () => {
    const csv = generateHistoryCsv(mockSubmissions);
    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain('Examination Title');
    expect(lines[2]).toContain("'=EvilExam");
  });
});
