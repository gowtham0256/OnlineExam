import { describe, expect, it } from 'vitest';
import { examReducer } from '../hooks/useExamSession.js';
import { computePaletteSummary, getQuestionStatus, getQuestionStatusLabel } from '../utils/examNavigation.js';
import { QUESTION_STATUS } from '../utils/constants.js';

const baseState = {
  id: 'att_1',
  currentIndex: 0,
  answers: {},
  visitedIds: ['q1'],
  markedReviewIds: [],
  tabSwitchCount: 0,
  questionSnapshots: [
    { id: 'q1', type: 'single' },
    { id: 'q2', type: 'multiple' },
    { id: 'q3', type: 'single' },
  ],
};

describe('examReducer and navigation logic', () => {
  it('selects single-choice and multiple-choice answers properly', () => {
    let state = examReducer(baseState, {
      type: 'SELECT_ANSWER',
      payload: { questionId: 'q1', optionId: 'a', questionType: 'single' },
    });
    expect(state.answers.q1).toEqual(['a']);

    state = examReducer(state, {
      type: 'SELECT_ANSWER',
      payload: { questionId: 'q1', optionId: 'b', questionType: 'single' },
    });
    expect(state.answers.q1).toEqual(['b']);

    state = examReducer(state, {
      type: 'SELECT_ANSWER',
      payload: { questionId: 'q2', optionId: 'a', questionType: 'multiple' },
    });
    state = examReducer(state, {
      type: 'SELECT_ANSWER',
      payload: { questionId: 'q2', optionId: 'c', questionType: 'multiple' },
    });
    expect(state.answers.q2).toEqual(['a', 'c']);

    // Deselecting in multiple choice removes option
    state = examReducer(state, {
      type: 'SELECT_ANSWER',
      payload: { questionId: 'q2', optionId: 'a', questionType: 'multiple' },
    });
    expect(state.answers.q2).toEqual(['c']);
  });

  it('clears answers and toggles review flags', () => {
    let state = examReducer(baseState, {
      type: 'SELECT_ANSWER',
      payload: { questionId: 'q1', optionId: 'a', questionType: 'single' },
    });
    state = examReducer(state, { type: 'TOGGLE_REVIEW', payload: { questionId: 'q1' } });
    expect(state.markedReviewIds).toEqual(['q1']);
    expect(
      getQuestionStatus({
        questionId: 'q1',
        answers: state.answers,
        visitedIds: state.visitedIds,
        markedReviewIds: state.markedReviewIds,
      })
    ).toBe(QUESTION_STATUS.ANSWERED_REVIEW);

    state = examReducer(state, { type: 'CLEAR_ANSWER', payload: { questionId: 'q1' } });
    expect(state.answers.q1).toBeUndefined();
    expect(
      getQuestionStatus({
        questionId: 'q1',
        answers: state.answers,
        visitedIds: state.visitedIds,
        markedReviewIds: state.markedReviewIds,
      })
    ).toBe(QUESTION_STATUS.REVIEW);
  });

  it('clamps navigation boundaries and tracks visited questions', () => {
    let state = examReducer(baseState, { type: 'PREV_QUESTION' });
    expect(state.currentIndex).toBe(0);

    state = examReducer(state, { type: 'GO_TO_QUESTION', payload: 99 });
    expect(state.currentIndex).toBe(2);
    expect(state.visitedIds).toContain('q3');

    state = examReducer(state, { type: 'NEXT_QUESTION' });
    expect(state.currentIndex).toBe(2);

    const summary = computePaletteSummary(
      state.questionSnapshots,
      state.answers,
      state.visitedIds,
      state.markedReviewIds
    );
    expect(summary.unanswered).toBe(2);
    expect(summary.notVisited).toBe(1);
    expect(getQuestionStatusLabel(QUESTION_STATUS.NOT_VISITED)).toBe('Not visited');
  });

  it('increments tab switch count', () => {
    const state = examReducer(baseState, { type: 'RECORD_TAB_SWITCH' });
    expect(state.tabSwitchCount).toBe(1);
  });
});
