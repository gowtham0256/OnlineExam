import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { useExamData } from '../context/ExamDataContext.jsx';
import { InvalidExamPage } from './ErrorPages.jsx';

export default function AnswerReviewPage() {
  const { submissionId } = useParams();
  const { submissions } = useExamData();
  const [filter, setFilter] = useState('all');

  const submission = submissions.find((s) => s.id === submissionId);

  const filteredQuestions = useMemo(() => {
    if (!submission) return [];
    const list = submission.result?.questionResults || [];
    if (filter === 'correct') return list.filter((q) => q.status === 'correct');
    if (filter === 'incorrect') {
      return list.filter((q) => q.status === 'incorrect' || q.status === 'partial');
    }
    if (filter === 'unanswered') return list.filter((q) => q.status === 'unanswered');
    return list;
  }, [submission, filter]);

  if (!submission) {
    return (
      <InvalidExamPage message="The requested examination attempt could not be found for review." />
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Answer Review</h1>
          <p className="page-subtitle">
            {submission.examSnapshot?.title} • Score: {submission.result?.totalScore}/
            {submission.result?.maxMarks} ({submission.result?.percentage}%)
          </p>
        </div>
        <div className="page-actions">
          <Link to={`/results/${submission.id}`} className="btn btn-secondary btn-sm">
            Back to Result Summary
          </Link>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter answer review"
        style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}
      >
        {[
          { key: 'all', label: `All (${submission.result?.totalQuestions || 0})` },
          { key: 'correct', label: `Correct (${submission.result?.correctCount || 0})` },
          {
            key: 'incorrect',
            label: `Incorrect (${(submission.result?.incorrectCount || 0) + (submission.result?.partialCount || 0)})`,
          },
          { key: 'unanswered', label: `Unanswered (${submission.result?.unansweredCount || 0})` },
        ].map((tab) => (
          <Button
            key={tab.key}
            size="sm"
            variant={filter === tab.key ? 'primary' : 'secondary'}
            onClick={() => setFilter(tab.key)}
            aria-pressed={filter === tab.key}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {filteredQuestions.length === 0 ? (
        <EmptyState
          title="No questions in this filter"
          description="Select another filter tab to inspect other questions from this attempt."
          action={
            <Button variant="secondary" size="sm" onClick={() => setFilter('all')}>
              Show All Questions
            </Button>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredQuestions.map((q, idx) => {
            const badgeClass =
              q.status === 'correct'
                ? 'badge-success'
                : q.status === 'unanswered'
                  ? 'badge-neutral'
                  : 'badge-error';

            return (
              <article key={q.questionId} className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                    marginBottom: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className={`badge ${badgeClass}`} style={{ textTransform: 'capitalize' }}>
                      {q.status}
                    </span>
                    <span className="badge badge-neutral">{q.topic}</span>
                    <span className="badge badge-neutral">{q.difficulty}</span>
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                    Marks: {q.marksObtained} / {q.maxMarks}
                  </span>
                </div>

                <h2 style={{ fontSize: '1.02rem', marginBottom: '0.85rem', whiteSpace: 'pre-wrap' }}>
                  {idx + 1}. {q.prompt}
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '0.9rem' }}>
                  {(q.options || []).map((opt) => {
                    const isSelected = q.selectedIds.includes(opt.id);
                    const isCorrect = q.correctIds.includes(opt.id);

                    let borderColor = 'var(--border-default)';
                    let bg = 'var(--bg-surface)';
                    if (isCorrect) {
                      borderColor = 'var(--color-success)';
                      bg = 'var(--color-success-soft)';
                    } else if (isSelected && !isCorrect) {
                      borderColor = 'var(--color-error)';
                      bg = 'var(--color-error-soft)';
                    }

                    return (
                      <div
                        key={opt.id}
                        style={{
                          padding: '0.6rem 0.85rem',
                          borderRadius: 'var(--radius-md)',
                          border: `1px solid ${borderColor}`,
                          backgroundColor: bg,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.75rem',
                          flexWrap: 'wrap',
                          fontSize: '0.9rem',
                        }}
                      >
                        <span>{opt.text}</span>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          {isSelected && <span className="badge badge-primary">Your Answer</span>}
                          {isCorrect && <span className="badge badge-success">Correct Answer</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <div
                    style={{
                      padding: '0.75rem 0.9rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-surface-muted)',
                      fontSize: '0.875rem',
                    }}
                  >
                    <strong>Explanation: </strong>
                    <span>{q.explanation}</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
