import { describe, expect, it } from 'vitest';
import { SEED_EXAMS } from '../data/seedExams.js';
import { SEED_QUESTIONS } from '../data/seedQuestions.js';
import { CATEGORIES } from '../utils/constants.js';

describe('Seed question bank and examinations integrity', () => {
  it('contains at least 105 unique questions with at least 15 per category', () => {
    expect(SEED_QUESTIONS.length).toBeGreaterThanOrEqual(105);

    const idSet = new Set();
    const promptSet = new Set();
    for (const q of SEED_QUESTIONS) {
      expect(idSet.has(q.id)).toBe(false);
      idSet.add(q.id);

      const normalizedPrompt = q.prompt.trim().toLowerCase();
      expect(promptSet.has(normalizedPrompt)).toBe(false);
      promptSet.add(normalizedPrompt);

      expect(q.options.length).toBeGreaterThanOrEqual(2);
      const optIds = new Set(q.options.map((o) => o.id));
      expect(q.correctOptionIds.length).toBeGreaterThanOrEqual(1);
      for (const cId of q.correctOptionIds) {
        expect(optIds.has(cId)).toBe(true);
      }
      expect(q.explanation.trim().length).toBeGreaterThan(10);
    }

    for (const category of CATEGORIES) {
      const count = SEED_QUESTIONS.filter((q) => q.category === category).length;
      expect(count).toBeGreaterThanOrEqual(15);
    }
  });

  it('has valid seed exams referencing existing question IDs', () => {
    const questionIdSet = new Set(SEED_QUESTIONS.map((q) => q.id));
    expect(SEED_EXAMS.length).toBeGreaterThanOrEqual(7);
    for (const exam of SEED_EXAMS) {
      expect(exam.durationMinutes).toBeGreaterThan(0);
      expect(exam.questionIds.length).toBeGreaterThan(0);
      for (const qId of exam.questionIds) {
        expect(questionIdSet.has(qId)).toBe(true);
      }
    }
  });
});
