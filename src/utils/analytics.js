import { CATEGORIES } from './constants.js';
import { roundScore } from './scoring.js';

export function computeDashboardStats(submissions = [], exams = []) {
  const safeSubs = Array.isArray(submissions) ? submissions : [];
  const totalAttempted = safeSubs.length;
  const completedCount = safeSubs.length;

  if (totalAttempted === 0) {
    return {
      totalAttempted: 0,
      completedCount: 0,
      averageScore: 0,
      highestScore: 0,
      passCount: 0,
      failCount: 0,
      passRate: 0,
      averageTimeSeconds: 0,
      recommendedCategories: CATEGORIES.slice(0, 3),
    };
  }

  let sumPct = 0;
  let highestScore = 0;
  let passCount = 0;
  let sumTime = 0;

  for (const sub of safeSubs) {
    const pct = Number(sub.result?.percentage) || 0;
    sumPct += pct;
    if (pct > highestScore) highestScore = pct;
    if (sub.result?.passed) passCount += 1;
    sumTime += Number(sub.timeTakenSeconds) || 0;
  }

  const failCount = totalAttempted - passCount;
  const averageScore = roundScore(sumPct / totalAttempted);
  const passRate = roundScore((passCount / totalAttempted) * 100);
  const averageTimeSeconds = Math.round(sumTime / totalAttempted);

  const recommendedCategories = computeRecommendedCategories(safeSubs, exams);

  return {
    totalAttempted,
    completedCount,
    averageScore,
    highestScore: roundScore(highestScore),
    passCount,
    failCount,
    passRate,
    averageTimeSeconds,
    recommendedCategories,
  };
}

export function computeRecommendedCategories(submissions = [], exams = []) {
  const catStats = new Map();
  for (const sub of submissions) {
    const cat = sub.examSnapshot?.category || 'General';
    const current = catStats.get(cat) || { sum: 0, count: 0 };
    current.sum += Number(sub.result?.percentage) || 0;
    current.count += 1;
    catStats.set(cat, current);
  }

  const weakTried = [];
  const untried = [];

  const availableCategories = Array.from(
    new Set([
      ...CATEGORIES,
      ...exams.filter((e) => e.published !== false).map((e) => e.category),
    ])
  );

  for (const cat of availableCategories) {
    const stat = catStats.get(cat);
    if (!stat) {
      untried.push({ category: cat, reason: 'Not attempted yet', average: null });
    } else {
      const avg = roundScore(stat.sum / stat.count);
      weakTried.push({ category: cat, reason: `Avg score ${avg}%`, average: avg });
    }
  }

  weakTried.sort((a, b) => a.average - b.average);
  return [...weakTried.filter((c) => c.average < 75), ...untried, ...weakTried.filter((c) => c.average >= 75)]
    .slice(0, 3)
    .map((item) => item.category);
}

export function computeAnalyticsData(submissions = []) {
  const safeSubs = [...(Array.isArray(submissions) ? submissions : [])].sort(
    (a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime()
  );

  if (safeSubs.length === 0) {
    return {
      hasData: false,
      totalAttempts: 0,
      averagePercentage: 0,
      averageAccuracy: 0,
      averageTimeSeconds: 0,
      passCount: 0,
      failCount: 0,
      strongestSubject: null,
      weakestSubject: null,
      scoreTrend: [],
      accuracyTrend: [],
      subjectPerformance: [],
      frequencyByDate: [],
      suggestions: [],
    };
  }

  let pctSum = 0;
  let accSum = 0;
  let timeSum = 0;
  let passCount = 0;

  const subjectMap = new Map();
  const dateMap = new Map();

  const scoreTrend = [];
  const accuracyTrend = [];

  safeSubs.forEach((sub, idx) => {
    const pct = Number(sub.result?.percentage) || 0;
    const acc = Number(sub.result?.accuracy) || 0;
    const time = Number(sub.timeTakenSeconds) || 0;
    const cat = sub.examSnapshot?.category || 'General';
    const label = `#${idx + 1}`;
    const shortDate = sub.submittedAt
      ? new Date(sub.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : label;

    pctSum += pct;
    accSum += acc;
    timeSum += time;
    if (sub.result?.passed) passCount += 1;

    scoreTrend.push({
      id: sub.id,
      label,
      date: shortDate,
      title: sub.examSnapshot?.title || 'Exam',
      value: pct,
    });

    accuracyTrend.push({
      id: sub.id,
      label,
      date: shortDate,
      title: sub.examSnapshot?.title || 'Exam',
      value: acc,
    });

    const subj = subjectMap.get(cat) || {
      subject: cat,
      attempts: 0,
      pctSum: 0,
      accSum: 0,
      passed: 0,
    };
    subj.attempts += 1;
    subj.pctSum += pct;
    subj.accSum += acc;
    if (sub.result?.passed) subj.passed += 1;
    subjectMap.set(cat, subj);

    const dayKey = sub.submittedAt ? String(sub.submittedAt).slice(0, 10) : 'Unknown';
    dateMap.set(dayKey, (dateMap.get(dayKey) || 0) + 1);
  });

  const subjectPerformance = Array.from(subjectMap.values())
    .map((s) => ({
      subject: s.subject,
      attempts: s.attempts,
      averageScore: roundScore(s.pctSum / s.attempts),
      averageAccuracy: roundScore(s.accSum / s.attempts),
      passRate: roundScore((s.passed / s.attempts) * 100),
    }))
    .sort((a, b) => b.averageScore - a.averageScore);

  const strongestSubject = subjectPerformance[0] || null;
  const weakestSubject =
    subjectPerformance.length > 1
      ? subjectPerformance[subjectPerformance.length - 1]
      : subjectPerformance[0] || null;

  const frequencyByDate = Array.from(dateMap.entries())
    .map(([date, count]) => ({ date, count }))
    .slice(-10);

  const suggestions = buildSuggestions({
    submissions: safeSubs,
    subjectPerformance,
    averageAccuracy: roundScore(accSum / safeSubs.length),
    averagePercentage: roundScore(pctSum / safeSubs.length),
  });

  return {
    hasData: true,
    totalAttempts: safeSubs.length,
    averagePercentage: roundScore(pctSum / safeSubs.length),
    averageAccuracy: roundScore(accSum / safeSubs.length),
    averageTimeSeconds: Math.round(timeSum / safeSubs.length),
    passCount,
    failCount: safeSubs.length - passCount,
    strongestSubject,
    weakestSubject,
    scoreTrend,
    accuracyTrend,
    subjectPerformance,
    frequencyByDate,
    suggestions,
  };
}

function buildSuggestions({ submissions, subjectPerformance, averageAccuracy, averagePercentage }) {
  const suggestions = [];

  const weakest = subjectPerformance[subjectPerformance.length - 1];
  if (weakest && weakest.averageScore < 70) {
    suggestions.push(
      `Focus on ${weakest.subject} where your current average is ${weakest.averageScore}%. Review missed question explanations after each attempt.`
    );
  }

  const totalUnanswered = submissions.reduce((acc, s) => acc + (s.result?.unansweredCount || 0), 0);
  const totalQuestions = submissions.reduce((acc, s) => acc + (s.result?.totalQuestions || 0), 0);
  if (totalQuestions > 0 && totalUnanswered / totalQuestions > 0.2) {
    suggestions.push(
      'More than 20% of questions were left unanswered across attempts. Practice pacing with the question palette and mark tricky items for review.'
    );
  }

  if (averageAccuracy < 65) {
    suggestions.push(
      `Your overall answer accuracy is ${averageAccuracy}%. On exams with negative marking, skip uncertain guesses rather than risking penalties.`
    );
  }

  if (submissions.length >= 2) {
    const latest = submissions[submissions.length - 1].result?.percentage || 0;
    const prev = submissions[submissions.length - 2].result?.percentage || 0;
    if (latest > prev) {
      suggestions.push(
        `Positive momentum: your latest score (${latest}%) improved over your previous attempt (${prev}%).`
      );
    }
  }

  if (suggestions.length === 0) {
    suggestions.push(
      `Strong performance (${averagePercentage}% average). Challenge yourself with Advanced difficulty assessments or mixed-category timed practice.`
    );
  }

  return suggestions;
}
