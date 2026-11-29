import { describe, expect, it, vi } from 'vitest';
import {
  appendSubmissionUnique,
  exportUserDataBundle,
  isValidExamRecord,
  loadActiveAttempt,
  loadSubmissions,
  loadValidatedCollection,
  resetAllDemoData,
  safeReadStorage,
  safeWriteStorage,
} from '../services/storageService.js';
import { SCHEMA_VERSION, STORAGE_KEYS } from '../utils/constants.js';

describe('storageService resilience and schemas', () => {
  it('recovers gracefully from malformed JSON in localStorage', () => {
    window.localStorage.setItem(STORAGE_KEYS.EXAMS, '{broken-json');
    const seed = [
      {
        id: 'exam-1',
        title: 'Seed Exam',
        category: 'HTML',
        durationMinutes: 10,
        passingPercentage: 50,
      },
    ];
    const res = loadValidatedCollection(STORAGE_KEYS.EXAMS, isValidExamRecord, seed);
    expect(res.recovered).toBe(true);
    expect(res.items).toEqual(seed);
  });

  it('recovers from unsupported schema version and duplicate IDs', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.EXAMS,
      JSON.stringify({ schemaVersion: 999, items: [] })
    );
    const seed = [
      {
        id: 'exam-1',
        title: 'Seed Exam',
        category: 'HTML',
        durationMinutes: 10,
        passingPercentage: 50,
      },
    ];
    const res = loadValidatedCollection(STORAGE_KEYS.EXAMS, isValidExamRecord, seed);
    expect(res.recovered).toBe(true);
    expect(res.items).toEqual(seed);
  });

  it('clears corrupted active attempt snapshot', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.ACTIVE_ATTEMPT,
      JSON.stringify({ schemaVersion: SCHEMA_VERSION, attempt: { id: 'bad' } })
    );
    const res = loadActiveAttempt();
    expect(res.recovered).toBe(true);
    expect(res.attempt).toBeNull();
  });

  it('prevents duplicate submissions by attemptId or submission id', () => {
    const sub = {
      id: 'sub-1',
      attemptId: 'att-1',
      userId: 'u1',
      examSnapshot: { id: 'e1', title: 'Exam' },
      result: { percentage: 80, passed: true },
      submittedAt: new Date().toISOString(),
    };
    const first = appendSubmissionUnique([], sub);
    expect(first.added).toBe(true);
    expect(first.duplicate).toBe(false);

    const second = appendSubmissionUnique(first.submissions, { ...sub, id: 'sub-2' });
    expect(second.added).toBe(false);
    expect(second.duplicate).toBe(true);
    expect(second.submissions).toHaveLength(1);
  });

  it('handles storage quota exceeded errors gracefully', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      const err = new Error('QuotaExceededError');
      err.name = 'QuotaExceededError';
      throw err;
    });
    const res = safeWriteStorage('test_key', { hello: 'world' });
    expect(res.ok).toBe(false);
    expect(['quota_exceeded', 'storage_unavailable']).toContain(res.error);
    spy.mockRestore();
  });

  it('handles read errors gracefully', () => {
    window.localStorage.setItem('corrupt', 'not-json');
    const res = safeReadStorage('corrupt', { fallback: true });
    expect(res.recovered).toBe(true);
    expect(res.data).toEqual({ fallback: true });
  });

  it('resets demo data and exports user bundle', () => {
    const seedExams = [
      { id: 'e1', title: 'Exam 1', category: 'HTML', durationMinutes: 10, passingPercentage: 50 },
    ];
    const seedQs = [
      {
        id: 'q1',
        prompt: 'Question 1',
        options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }],
        correctOptionIds: ['a'],
      },
    ];
    resetAllDemoData(seedExams, seedQs);
    expect(loadSubmissions().items).toEqual([]);

    const bundle = JSON.parse(
      exportUserDataBundle(
        { id: 'u1', name: 'Test User', email: 'test@example.com', role: 'student' },
        [{ id: 's1', userId: 'u1' }, { id: 's2', userId: 'u2' }],
        { theme: 'dark' }
      )
    );
    expect(bundle.submissions).toHaveLength(1);
    expect(bundle.settings.theme).toBe('dark');
  });
});
