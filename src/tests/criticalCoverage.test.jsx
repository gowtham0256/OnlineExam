import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useExamSession } from '../hooks/useExamSession.js';
import { useExamTimer } from '../hooks/useExamTimer.js';
import { MULTI_ANSWER_RULES, QUESTION_STATUS } from '../utils/constants.js';
import { clampQuestionIndex, getQuestionStatusLabel } from '../utils/examNavigation.js';
import { calculateExamResult, evaluateQuestion } from '../utils/scoring.js';
import { calculateRemainingSeconds, calculateTimeTakenSeconds, computeDeadlineMs, formatDurationHMS, formatHumanDuration } from '../utils/timer.js';

describe('Critical Examination, Timer, and Scoring 90%+ Branch Coverage', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('covers all scoring branches including partial, invalid marks, zero max marks, and missing options', () => {
    const emptyQ = { id: 'q-empty', type: 'single' };
    const evEmpty = evaluateQuestion(emptyQ, ['a']);
    expect(evEmpty.status).toBe('unanswered');
    expect(evEmpty.maxMarks).toBe(0);

    const exactMulti = {
      id: 'q-multi',
      type: 'multiple',
      marks: 4,
      negativeMarks: 1,
      options: [
        { id: 'a', text: 'A' },
        { id: 'b', text: 'B' },
      ],
      correctOptionIds: ['a', 'b'],
    };
    expect(evaluateQuestion(exactMulti, ['a', 'b'], MULTI_ANSWER_RULES.PARTIAL).status).toBe('correct');
    expect(evaluateQuestion(exactMulti, ['a'], MULTI_ANSWER_RULES.EXACT).status).toBe('incorrect');

    const resZeroPassing = calculateExamResult({
      questions: [{ id: 'q0', marks: 0, negativeMarks: 0, options: [], correctOptionIds: [] }],
      answers: {},
      passingPercentage: 0,
    });
    expect(resZeroPassing.passed).toBe(true);

    const resInvalidPassing = calculateExamResult({
      questions: [
        {
          id: 'q1',
          category: 'SQL',
          type: 'single',
          marks: 2,
          negativeMarks: 0,
          options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }],
          correctOptionIds: ['a'],
        },
        {
          id: 'q2',
          category: 'SQL',
          type: 'single',
          marks: 2,
          negativeMarks: 0,
          options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }],
          correctOptionIds: ['a'],
        },
      ],
      answers: { q1: ['a'], q2: ['b'] },
      passingPercentage: 'invalid',
    });
    expect(resInvalidPassing.passingPercentage).toBe(50);
    expect(resInvalidPassing.categoryBreakdown[0].percentage).toBe(50);
  });

  it('covers all timer branches including visibilitychange, focus, forceResync, and disabled state', () => {
    expect(computeDeadlineMs(NaN, 0)).toBeGreaterThan(0);
    expect(calculateRemainingSeconds(100_000, 20_000, Infinity)).toBe(80);
    expect(formatDurationHMS(-10)).toBe('00:00:00');
    expect(formatHumanDuration(NaN)).toBe('0s');
    expect(calculateTimeTakenSeconds(NaN, 1000, 60)).toBe(0);
    expect(calculateTimeTakenSeconds(1000, 5000, -1)).toBe(4);

    vi.useFakeTimers();
    const now = 5_000_000;
    vi.setSystemTime(now);
    const onExpire = vi.fn();

    const { result, rerender } = renderHook(
      ({ enabled, deadlineMs }) =>
        useExamTimer({ deadlineMs, durationSeconds: 20, enabled, onExpire }),
      { initialProps: { enabled: false, deadlineMs: now + 20_000 } }
    );
    expect(result.current.remainingSeconds).toBe(0);
    expect(result.current.forceResync()).toBe(0);

    rerender({ enabled: true, deadlineMs: now + 20_000 });
    expect(result.current.remainingSeconds).toBe(20);
    expect(result.current.isCritical).toBe(true);

    act(() => {
      vi.setSystemTime(now + 10_000);
      window.dispatchEvent(new Event('focus'));
    });
    expect(result.current.remainingSeconds).toBe(10);

    let synced;
    act(() => {
      vi.setSystemTime(now + 12_000);
      document.dispatchEvent(new Event('visibilitychange'));
      synced = result.current.forceResync();
    });
    expect(synced).toBe(8);
  });

  it('covers examNavigation edge branches', () => {
    expect(clampQuestionIndex(0, 0)).toBe(0);
    expect(clampQuestionIndex(-5, 3)).toBe(0);
    expect(clampQuestionIndex(1.5, 3)).toBe(0);
    expect(getQuestionStatusLabel(QUESTION_STATUS.ANSWERED)).toBe('Answered');
    expect(getQuestionStatusLabel(QUESTION_STATUS.UNANSWERED)).toBe('Visited, unanswered');
    expect(getQuestionStatusLabel(QUESTION_STATUS.REVIEW)).toBe('Marked for review');
    expect(getQuestionStatusLabel(QUESTION_STATUS.ANSWERED_REVIEW)).toBe('Answered and marked for review');
  });

  it('covers useExamSession lifecycle, navigation, duplicate submit lock, and fullscreen', async () => {
    const attempt = {
      id: 'att-cov-1',
      examId: 'exam-1',
      userId: 'u1',
      userName: 'Student',
      startedAtMs: 1_000_000,
      deadlineMs: 1_600_000,
      durationSeconds: 600,
      currentIndex: 0,
      answers: {},
      visitedIds: ['q1'],
      markedReviewIds: [],
      tabSwitchCount: 0,
      examSnapshot: { id: 'exam-1', title: 'Exam 1', passingPercentage: 50, multiAnswerRule: 'exact' },
      questionSnapshots: [
        {
          id: 'q1',
          type: 'single',
          marks: 2,
          negativeMarks: 0.5,
          options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }],
          correctOptionIds: ['a'],
        },
        {
          id: 'q2',
          type: 'multiple',
          marks: 2,
          negativeMarks: 0,
          options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }],
          correctOptionIds: ['a', 'b'],
        },
      ],
    };

    const setActiveAttempt = vi.fn();
    const recordSubmission = vi.fn(() => ({ added: true, duplicate: false }));
    const onSubmitted = vi.fn();
    const onTabSwitchWarning = vi.fn();

    const { result } = renderHook(() =>
      useExamSession({
        activeAttempt: attempt,
        setActiveAttempt,
        recordSubmission,
        enableTabWarnings: true,
        onSubmitted,
        onTabSwitchWarning,
      })
    );

    act(() => {
      result.current.selectAnswer('q1', 'a', 'single');
      result.current.toggleReview('q1');
      result.current.nextQuestion();
      result.current.goToQuestion(1);
      result.current.prevQuestion();
      result.current.clearAnswer('q1');
    });

    expect(result.current.attempt.currentIndex).toBe(0);
    expect(result.current.attempt.answers.q1).toBeUndefined();

    await act(async () => {
      await result.current.toggleFullscreen();
    });

    act(() => {
      result.current.dismissOtherTabConflict();
    });
    expect(result.current.otherTabConflict).toBe(false);

    let firstSub;
    let secondSub;
    act(() => {
      firstSub = result.current.submitAttempt('manual');
      secondSub = result.current.submitAttempt('timeout');
    });

    expect(firstSub).not.toBeNull();
    expect(secondSub).toBeNull();
    expect(recordSubmission).toHaveBeenCalledTimes(1);
    expect(onSubmitted).toHaveBeenCalledTimes(1);
  });
});
