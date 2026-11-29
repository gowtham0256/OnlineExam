function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  // Neutralize spreadsheet formula injection characters
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function generateHistoryCsv(submissions = []) {
  const headers = [
    'Attempt ID',
    'Attempt Date',
    'Examination Title',
    'Category',
    'Difficulty',
    'Score',
    'Max Marks',
    'Percentage',
    'Status',
    'Correct',
    'Incorrect',
    'Unanswered',
    'Accuracy (%)',
    'Time Taken (s)',
    'Submission Reason',
  ];

  const rows = (Array.isArray(submissions) ? submissions : []).map((sub) => [
    sub.id || '',
    sub.submittedAt || '',
    sub.examSnapshot?.title || '',
    sub.examSnapshot?.category || '',
    sub.examSnapshot?.difficulty || '',
    sub.result?.totalScore ?? 0,
    sub.result?.maxMarks ?? 0,
    sub.result?.percentage ?? 0,
    sub.result?.passed ? 'Passed' : 'Failed',
    sub.result?.correctCount ?? 0,
    sub.result?.incorrectCount ?? 0,
    sub.result?.unansweredCount ?? 0,
    sub.result?.accuracy ?? 0,
    sub.timeTakenSeconds ?? 0,
    sub.submissionReason || 'manual',
  ]);

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  return lines.join('\r\n');
}

export function downloadTextFile(content, filename, mimeType = 'text/csv;charset=utf-8;') {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}
