import { QUESTION_STATUS } from './constants.js';

export function clampQuestionIndex(index, totalQuestions) {
  if (!Number.isInteger(totalQuestions) || totalQuestions <= 0) return 0;
  if (!Number.isInteger(index) || index < 0) return 0;
  if (index >= totalQuestions) return totalQuestions - 1;
  return index;
}

export function isQuestionAnswered(answersMap = {}, questionId) {
  const selected = answersMap?.[questionId];
  return Array.isArray(selected) && selected.length > 0;
}

export function getQuestionStatus({ questionId, answers = {}, visitedIds = [], markedReviewIds = [] }) {
  const answered = isQuestionAnswered(answers, questionId);
  const marked = Array.isArray(markedReviewIds) && markedReviewIds.includes(questionId);
  const visited = Array.isArray(visitedIds) && visitedIds.includes(questionId);

  if (answered && marked) return QUESTION_STATUS.ANSWERED_REVIEW;
  if (marked) return QUESTION_STATUS.REVIEW;
  if (answered) return QUESTION_STATUS.ANSWERED;
  if (visited) return QUESTION_STATUS.UNANSWERED;
  return QUESTION_STATUS.NOT_VISITED;
}

export function getQuestionStatusLabel(status) {
  switch (status) {
    case QUESTION_STATUS.ANSWERED:
      return 'Answered';
    case QUESTION_STATUS.UNANSWERED:
      return 'Visited, unanswered';
    case QUESTION_STATUS.REVIEW:
      return 'Marked for review';
    case QUESTION_STATUS.ANSWERED_REVIEW:
      return 'Answered and marked for review';
    case QUESTION_STATUS.NOT_VISITED:
    default:
      return 'Not visited';
  }
}

export function computePaletteSummary(questions = [], answers = {}, visitedIds = [], markedReviewIds = []) {
  const summary = {
    total: questions.length,
    answered: 0,
    unanswered: 0,
    review: 0,
    answeredReview: 0,
    notVisited: 0,
  };

  for (const q of questions) {
    const status = getQuestionStatus({
      questionId: q.id,
      answers,
      visitedIds,
      markedReviewIds,
    });
    if (status === QUESTION_STATUS.ANSWERED) summary.answered += 1;
    else if (status === QUESTION_STATUS.UNANSWERED) summary.unanswered += 1;
    else if (status === QUESTION_STATUS.REVIEW) summary.review += 1;
    else if (status === QUESTION_STATUS.ANSWERED_REVIEW) summary.answeredReview += 1;
    else summary.notVisited += 1;
  }

  return summary;
}
