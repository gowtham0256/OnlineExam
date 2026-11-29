import { MULTI_ANSWER_RULES } from './constants.js';

export function roundScore(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function normalizeSelectedIds(rawSelected, validOptionIds) {
  if (!Array.isArray(rawSelected)) return [];
  const seen = new Set();
  const result = [];
  for (const id of rawSelected) {
    if (typeof id === 'string' && validOptionIds.has(id) && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

export function evaluateQuestion(question, rawSelectedIds, multiAnswerRule = MULTI_ANSWER_RULES.EXACT) {
  const options = Array.isArray(question?.options) ? question.options : [];
  const validOptionIds = new Set(options.map((opt) => opt.id));
  const correctIds = Array.isArray(question?.correctOptionIds)
    ? question.correctOptionIds.filter((id) => validOptionIds.has(id))
    : [];
  const selectedIds = normalizeSelectedIds(rawSelectedIds, validOptionIds);

  const positiveMarks = Number.isFinite(Number(question?.marks)) && Number(question.marks) > 0
    ? Number(question.marks)
    : 0;
  const negativeMarks = Number.isFinite(Number(question?.negativeMarks)) && Number(question.negativeMarks) >= 0
    ? Number(question.negativeMarks)
    : 0;

  if (selectedIds.length === 0) {
    return {
      status: 'unanswered',
      isCorrect: false,
      marksObtained: 0,
      maxMarks: positiveMarks,
      selectedIds,
      correctIds,
    };
  }

  const correctSet = new Set(correctIds);
  const selectedSet = new Set(selectedIds);
  const isExactMatch =
    correctSet.size > 0 &&
    selectedSet.size === correctSet.size &&
    correctIds.every((id) => selectedSet.has(id));

  if (question?.type === 'multiple' && multiAnswerRule === MULTI_ANSWER_RULES.PARTIAL && correctSet.size > 0) {
    const hasWrongSelection = selectedIds.some((id) => !correctSet.has(id));
    if (hasWrongSelection) {
      return {
        status: 'incorrect',
        isCorrect: false,
        marksObtained: roundScore(-negativeMarks),
        maxMarks: positiveMarks,
        selectedIds,
        correctIds,
      };
    }
    const ratio = selectedIds.length / correctSet.size;
    return {
      status: isExactMatch ? 'correct' : 'partial',
      isCorrect: isExactMatch,
      marksObtained: roundScore(positiveMarks * ratio),
      maxMarks: positiveMarks,
      selectedIds,
      correctIds,
    };
  }

  if (isExactMatch) {
    return {
      status: 'correct',
      isCorrect: true,
      marksObtained: roundScore(positiveMarks),
      maxMarks: positiveMarks,
      selectedIds,
      correctIds,
    };
  }

  return {
    status: 'incorrect',
    isCorrect: false,
    marksObtained: roundScore(-negativeMarks),
    maxMarks: positiveMarks,
    selectedIds,
    correctIds,
  };
}

/**
 * Computes full examination result from immutable question snapshot and answers map.
 *
 * Scoring formula:
 * - Total Score = sum(question.marksObtained), rounded to 2 decimal places.
 * - Percentage = maxMarks > 0 ? clamp(round((totalScore / maxMarks) * 100), 0, 100) : 0.
 * - Pass status = maxMarks > 0 ? percentage >= passingPercentage : passingPercentage === 0.
 * - Accuracy = answeredCount > 0 ? round((correctCount / answeredCount) * 100) : 0.
 */
export function calculateExamResult({
  questions = [],
  answers = {},
  passingPercentage = 50,
  multiAnswerRule = MULTI_ANSWER_RULES.EXACT,
}) {
  const safePassing = Number.isFinite(Number(passingPercentage))
    ? Math.min(100, Math.max(0, Number(passingPercentage)))
    : 50;

  let totalScore = 0;
  let maxMarks = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  let partialCount = 0;

  const categoryMap = new Map();
  const questionResults = [];

  for (const question of questions) {
    const evalRes = evaluateQuestion(question, answers[question.id], multiAnswerRule);
    totalScore += evalRes.marksObtained;
    maxMarks += evalRes.maxMarks;

    if (evalRes.status === 'correct') correctCount += 1;
    else if (evalRes.status === 'partial') partialCount += 1;
    else if (evalRes.status === 'incorrect') incorrectCount += 1;
    else unansweredCount += 1;

    const topicKey = question.topic || question.category || 'General';
    const existingCat = categoryMap.get(topicKey) || {
      name: topicKey,
      totalQuestions: 0,
      correct: 0,
      incorrect: 0,
      unanswered: 0,
      score: 0,
      maxMarks: 0,
    };
    existingCat.totalQuestions += 1;
    if (evalRes.status === 'correct') existingCat.correct += 1;
    else if (evalRes.status === 'unanswered') existingCat.unanswered += 1;
    else existingCat.incorrect += 1;
    existingCat.score = roundScore(existingCat.score + evalRes.marksObtained);
    existingCat.maxMarks = roundScore(existingCat.maxMarks + evalRes.maxMarks);
    categoryMap.set(topicKey, existingCat);

    questionResults.push({
      questionId: question.id,
      prompt: question.prompt,
      category: question.category,
      topic: question.topic || question.category,
      difficulty: question.difficulty || 'Intermediate',
      type: question.type || 'single',
      options: question.options || [],
      explanation: question.explanation || '',
      ...evalRes,
    });
  }

  const roundedTotal = roundScore(totalScore);
  const roundedMax = roundScore(maxMarks);
  const rawPercentage = roundedMax > 0 ? roundScore((roundedTotal / roundedMax) * 100) : 0;
  const percentage = Math.max(0, Math.min(100, rawPercentage));
  const passed = roundedMax > 0 ? percentage >= safePassing : safePassing === 0;
  const answeredCount = correctCount + incorrectCount + partialCount;
  const accuracy = answeredCount > 0 ? roundScore((correctCount / answeredCount) * 100) : 0;

  const categoryBreakdown = Array.from(categoryMap.values()).map((item) => ({
    ...item,
    percentage: item.maxMarks > 0 ? Math.max(0, roundScore((item.score / item.maxMarks) * 100)) : 0,
  }));

  return {
    totalScore: roundedTotal,
    maxMarks: roundedMax,
    percentage,
    rawPercentage,
    passingPercentage: safePassing,
    passed,
    totalQuestions: questions.length,
    correctCount,
    partialCount,
    incorrectCount,
    unansweredCount,
    answeredCount,
    accuracy,
    categoryBreakdown,
    questionResults,
  };
}
