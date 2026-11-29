import { describe, expect, it } from 'vitest';
import { calculateExamResult, evaluateQuestion, roundScore } from '../utils/scoring.js';
import { MULTI_ANSWER_RULES } from '../utils/constants.js';

const sampleQuestions = [
  {
    id: 'q1',
    category: 'HTML',
    topic: 'Semantics',
    difficulty: 'Beginner',
    type: 'single',
    prompt: 'Q1',
    options: [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B' },
    ],
    correctOptionIds: ['a'],
    marks: 2,
    negativeMarks: 0.5,
  },
  {
    id: 'q2',
    category: 'HTML',
    topic: 'Forms',
    difficulty: 'Intermediate',
    type: 'single',
    prompt: 'Q2',
    options: [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B' },
    ],
    correctOptionIds: ['b'],
    marks: 2,
    negativeMarks: 0.5,
  },
  {
    id: 'q3',
    category: 'CSS',
    topic: 'Layout',
    difficulty: 'Advanced',
    type: 'multiple',
    prompt: 'Q3',
    options: [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B' },
      { id: 'c', text: 'C' },
    ],
    correctOptionIds: ['a', 'c'],
    marks: 3,
    negativeMarks: 1,
  },
];

describe('scoring utilities', () => {
  it('rounds floating point numbers accurately to 2 decimals', () => {
    expect(roundScore(1.005)).toBe(1.01);
    expect(roundScore(NaN)).toBe(0);
    expect(roundScore(2 / 3)).toBe(0.67);
  });

  it('scores all answers correct', () => {
    const res = calculateExamResult({
      questions: sampleQuestions,
      answers: { q1: ['a'], q2: ['b'], q3: ['a', 'c'] },
      passingPercentage: 60,
    });
    expect(res.totalScore).toBe(7);
    expect(res.maxMarks).toBe(7);
    expect(res.percentage).toBe(100);
    expect(res.passed).toBe(true);
    expect(res.correctCount).toBe(3);
    expect(res.incorrectCount).toBe(0);
    expect(res.unansweredCount).toBe(0);
    expect(res.accuracy).toBe(100);
  });

  it('scores all answers incorrect with negative marking and clamps percentage >= 0', () => {
    const res = calculateExamResult({
      questions: sampleQuestions,
      answers: { q1: ['b'], q2: ['a'], q3: ['a'] },
      passingPercentage: 50,
    });
    expect(res.totalScore).toBe(-2);
    expect(res.rawPercentage).toBe(-28.57);
    expect(res.percentage).toBe(0);
    expect(res.passed).toBe(false);
    expect(res.incorrectCount).toBe(3);
    expect(res.accuracy).toBe(0);
  });

  it('scores all questions unanswered as 0 without penalty', () => {
    const res = calculateExamResult({
      questions: sampleQuestions,
      answers: {},
      passingPercentage: 40,
    });
    expect(res.totalScore).toBe(0);
    expect(res.unansweredCount).toBe(3);
    expect(res.answeredCount).toBe(0);
    expect(res.accuracy).toBe(0);
    expect(res.passed).toBe(false);
  });

  it('handles partial completion and multiple-answer partial rule', () => {
    const res = calculateExamResult({
      questions: sampleQuestions,
      answers: { q1: ['a'], q3: ['a'] },
      passingPercentage: 50,
      multiAnswerRule: MULTI_ANSWER_RULES.PARTIAL,
    });
    // q1: +2, q2: 0, q3: 1.5 (1/2 of 3) => 3.5 / 7 = 50%
    expect(res.totalScore).toBe(3.5);
    expect(res.percentage).toBe(50);
    expect(res.passed).toBe(true);
    expect(res.partialCount).toBe(1);
  });

  it('applies negative penalty on partial mode when a wrong option is included', () => {
    const ev = evaluateQuestion(
      sampleQuestions[2],
      ['a', 'b'],
      MULTI_ANSWER_RULES.PARTIAL
    );
    expect(ev.status).toBe('incorrect');
    expect(ev.marksObtained).toBe(-1);
  });

  it('prevents division by zero when max marks is 0', () => {
    const zeroMarksQ = [{ ...sampleQuestions[0], marks: 0, negativeMarks: 0 }];
    const res = calculateExamResult({
      questions: zeroMarksQ,
      answers: { q1: ['a'] },
      passingPercentage: 50,
    });
    expect(res.maxMarks).toBe(0);
    expect(res.percentage).toBe(0);
    expect(res.passed).toBe(false);
  });

  it('handles exact passing boundary vs just below', () => {
    const twoQs = [
      { ...sampleQuestions[0], marks: 50, negativeMarks: 0 },
      { ...sampleQuestions[1], marks: 50, negativeMarks: 0 },
    ];
    const passExact = calculateExamResult({
      questions: twoQs,
      answers: { q1: ['a'] },
      passingPercentage: 50,
    });
    expect(passExact.percentage).toBe(50);
    expect(passExact.passed).toBe(true);

    const failBelow = calculateExamResult({
      questions: twoQs,
      answers: { q1: ['a'] },
      passingPercentage: 50.01,
    });
    expect(failBelow.passed).toBe(false);
  });

  it('ignores invalid or duplicate option IDs in selected answers', () => {
    const ev = evaluateQuestion(sampleQuestions[0], ['a', 'a', 'nonexistent']);
    expect(ev.isCorrect).toBe(true);
    expect(ev.selectedIds).toEqual(['a']);
  });
});
