import { Link, useParams } from 'react-router-dom';
import { HorizontalBarChart } from '../components/analytics/Charts.jsx';
import { Button } from '../components/common/Button.jsx';
import { IconCheck, IconClock, IconPrinter, IconX } from '../components/common/Icons.jsx';
import { StatCard } from '../components/dashboard/StatCard.jsx';
import { useExamData } from '../context/ExamDataContext.jsx';
import { formatHumanDuration } from '../utils/timer.js';
import { InvalidExamPage } from './ErrorPages.jsx';

export default function ExamResultsPage() {
  const { submissionId } = useParams();
  const { submissions, exams } = useExamData();

  const submission = submissions.find((s) => s.id === submissionId);

  if (!submission) {
    return (
      <InvalidExamPage message="The requested examination result record could not be found." />
    );
  }

  const { examSnapshot, result, timeTakenSeconds, submittedAt, submissionReason } = submission;
  const examStillExists = exams.some((e) => e.id === examSnapshot?.id);

  const categoryChartItems = (result.categoryBreakdown || []).map((c) => ({
    subject: c.name,
    averageScore: c.percentage,
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
            <span className={`badge ${result.passed ? 'badge-success' : 'badge-error'}`}>
              {result.passed ? 'PASSED' : 'FAILED'}
            </span>
            <span className="badge badge-neutral">
              {submissionReason === 'timeout' ? 'Auto-submitted on timeout' : 'Manual submission'}
            </span>
          </div>
          <h1 className="page-title">{examSnapshot?.title} — Result Report</h1>
          <p className="page-subtitle">
            Submitted on {new Date(submittedAt).toLocaleString()} • Passing criteria:{' '}
            {result.passingPercentage}%
          </p>
        </div>

        <div className="page-actions no-print">
          <Button variant="secondary" onClick={() => window.print()}>
            <IconPrinter size={16} />
            <span>Print Report</span>
          </Button>
          <Link to={`/results/${submission.id}/review`} className="btn btn-primary">
            Review Answers
          </Link>
        </div>
      </div>

      <div className="grid-stats" style={{ marginBottom: '1.5rem' }}>
        <StatCard
          label="Total Score"
          value={`${result.totalScore} / ${result.maxMarks}`}
          helper={`Raw percentage: ${result.rawPercentage}%`}
          accent={result.passed ? 'success' : 'error'}
          icon={result.passed ? <IconCheck size={18} /> : <IconX size={18} />}
        />
        <StatCard
          label="Final Percentage"
          value={`${result.percentage}%`}
          helper={result.passed ? 'Met passing threshold' : `Required ${result.passingPercentage}%`}
          accent={result.passed ? 'success' : 'warning'}
        />
        <StatCard
          label="Accuracy"
          value={`${result.accuracy}%`}
          helper={`${result.correctCount} correct of ${result.answeredCount} answered`}
        />
        <StatCard
          label="Time Taken"
          value={formatHumanDuration(timeTakenSeconds)}
          helper={`Allocated: ${examSnapshot?.durationMinutes}m`}
          icon={<IconClock size={18} />}
        />
      </div>

      <div className="grid-equal-two" style={{ marginBottom: '1.5rem' }}>
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>
            Response Breakdown
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '0.75rem',
              textAlign: 'center',
              marginBottom: '1rem',
            }}
          >
            <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-success-soft)' }}>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--color-success)' }}>
                {result.correctCount}
              </div>
              <div style={{ fontSize: '0.8rem' }}>Correct</div>
            </div>
            <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-error-soft)' }}>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--color-error)' }}>
                {result.incorrectCount}
              </div>
              <div style={{ fontSize: '0.8rem' }}>Incorrect</div>
            </div>
            <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-surface-muted)' }}>
              <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>{result.unansweredCount}</div>
              <div style={{ fontSize: '0.8rem' }}>Unanswered</div>
            </div>
          </div>

          <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', margin: 0 }}>
            <strong>Scoring Formula:</strong> Total Score = sum of per-question marks obtained
            (positive marks for exact answers, minus configured negative marks for incorrect
            attempts, 0 for unanswered), rounded to 2 decimal places. Percentage is clamped to
            0–100%.
          </p>
        </section>

        <section className="card">
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>
            Topic-Wise Performance
          </h2>
          <HorizontalBarChart items={categoryChartItems} />
        </section>
      </div>

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h2 className="card-title">Question-Wise Analysis</h2>
          <Link to={`/results/${submission.id}/review`} className="btn btn-secondary btn-sm no-print">
            Detailed Explanations
          </Link>
        </div>

        <div className="table-scroll" style={{ border: 'none' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Topic</th>
                <th scope="col">Difficulty</th>
                <th scope="col">Outcome</th>
                <th scope="col">Marks</th>
              </tr>
            </thead>
            <tbody>
              {(result.questionResults || []).map((qr, idx) => (
                <tr key={qr.questionId}>
                  <td>{idx + 1}</td>
                  <td>{qr.topic}</td>
                  <td>{qr.difficulty}</td>
                  <td>
                    <span
                      className={`badge ${
                        qr.status === 'correct'
                          ? 'badge-success'
                          : qr.status === 'unanswered'
                            ? 'badge-neutral'
                            : 'badge-error'
                      }`}
                    >
                      {qr.status}
                    </span>
                  </td>
                  <td>
                    {qr.marksObtained} / {qr.maxMarks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="no-print" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        {examStillExists && (
          <Link to={`/exams/${examSnapshot.id}/instructions`} className="btn btn-primary">
            Retake Examination
          </Link>
        )}
        <Link to="/dashboard" className="btn btn-secondary">
          Return to Dashboard
        </Link>
        <Link to="/history" className="btn btn-ghost">
          View All History
        </Link>
      </div>
    </div>
  );
}
