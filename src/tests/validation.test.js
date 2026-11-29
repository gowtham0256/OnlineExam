import { describe, expect, it } from 'vitest';
import { validateAuthForm, validateExamForm, validateQuestionForm } from '../utils/validation.js';

describe('validation utilities', () => {
  it('validates login and registration auth forms', () => {
    const empty = validateAuthForm({ mode: 'register', name: '   ', email: 'bad', passcode: '12' });
    expect(empty.isValid).toBe(false);
    expect(empty.errors.name).toBeDefined();
    expect(empty.errors.email).toBeDefined();
    expect(empty.errors.passcode).toBeDefined();

    const valid = validateAuthForm({
      mode: 'login',
      email: 'student@examflow.demo',
      passcode: 'demo1234',
    });
    expect(valid.isValid).toBe(true);
  });

  it('rejects duplicate exam titles, invalid durations, and out-of-range passing %', () => {
    const existing = [{ id: 'e1', title: 'HTML5 Mastery' }];
    const dup = validateExamForm(
      {
        title: ' html5 mastery ',
        description: 'Valid long description here.',
        category: 'HTML',
        difficulty: 'Beginner',
        durationMinutes: -5,
        passingPercentage: 110,
        defaultMarks: 2,
        negativeMarks: 3,
      },
      existing
    );
    expect(dup.isValid).toBe(false);
    expect(dup.errors.title).toContain('already exists');
    expect(dup.errors.durationMinutes).toBeDefined();
    expect(dup.errors.passingPercentage).toBeDefined();
    expect(dup.errors.negativeMarks).toBeDefined();
  });

  it('validates question options and correct answers', () => {
    const invalidQ = validateQuestionForm({
      prompt: 'Short',
      category: 'HTML',
      topic: 'Tags',
      marks: 2,
      negativeMarks: 0.5,
      explanation: 'Valid explanation text',
      type: 'single',
      options: [
        { id: 'a', text: 'Same' },
        { id: 'b', text: 'same' },
      ],
      correctOptionIds: ['a', 'b'],
    });
    expect(invalidQ.isValid).toBe(false);
    expect(invalidQ.errors.options).toBeDefined();
    expect(invalidQ.errors.correctOptionIds).toBeDefined();

    const missingCorrect = validateQuestionForm({
      prompt: 'Which tag creates a paragraph?',
      category: 'HTML',
      topic: 'Tags',
      marks: 2,
      negativeMarks: 0,
      explanation: 'The <p> tag defines a paragraph.',
      type: 'single',
      options: [
        { id: 'a', text: '<p>' },
        { id: 'b', text: '<div>' },
      ],
      correctOptionIds: [],
    });
    expect(missingCorrect.isValid).toBe(false);
    expect(missingCorrect.errors.correctOptionIds).toBeDefined();
  });
});
