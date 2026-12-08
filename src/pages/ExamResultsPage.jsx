import { Link, useParams } from 'react-router-dom';
import { HorizontalBarChart } from '../components/analytics/Charts.jsx';
import { Button } from '../components/common/Button.jsx';
import { IconPrinter } from '../components/common/Icons.jsx';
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

  const topicItems = (result.categoryBreakdown || []).map((c) => ({
    subject: c.name,
    averageScore: c.percentage,
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="row-wrap" style={{ marginBottom: '0.35rem' }}>
            <span className={`badge ${result.passed ? 'badge-success' : 'badge-error'}`}>
              {result.passed ? 'PASSED' : 'FAILED'}
            </span>
            <span className="text-small">
              {submissionReason === 'timeout' ? 'Auto-submitted on timeout' : 'Manual submission'}
            </span>
          </div>
          <h1 className="page-title">{examSnapshot?.title} — Result Report</h1>
          <p className="page-subtitle">
            Submitted {new Date(submittedAt).toLocaleString()} • Passing mark:{' '}
            {result.passingPercentage}%
          </p>
        </div>

        <div className="page-actions no-print">
          <Button variant="secondary" onClick={() => window.print()}>
            <IconPrinter size={15} />
            <span>Print Report</span>
          </Button>
          <Link to={`/results/${submission.id}/review`} className="btn btn-primary">
            Review Answers
          </Link>
        </div>
      </div>

      <div className="grid-stats section-gap">
        <StatCard
          label="Total Score"
          value={`${result.totalScore} / ${result.maxMarks}`}
          helper={`Raw percentage: ${result.rawPercentage}%`}
        />
        <StatCard
          label="Percentage"
          value={`${result.percentage}%`}
          helper={result.passed ? 'Met passing threshold' : `Required ${result.passingPercentage}%`}
        />
        <StatCard
          label="Accuracy"
          value={`${result.accuracy}%`}
          helper={`${result.correctCount} correct of ${result.answeredCount} answered`}
        />
        <StatCard
          label="Time Taken"
          value={formatHumanDuration(timeTakenSeconds)}
          helper={`Allocated: ${examSnapshot?.durationMinutes} min`}
        />
      </div>

      <div className="grid-equal-two section-gap">
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: '0.85rem' }}>
            Response Summary
          </h2>
          <div className="summary-trio" style={{ marginBottom: '0.9rem' }}>
            <div className="summary-tile summary-tile-success">
              <div className="stat-value" style={{ color: 'var(--color-success)' }}>
                {result.correctCount}
              </div>
              <div className="text-small">Correct</div>
            </div>
            <div className="summary-tile summary-tile-error">
              <div className="stat-value" style={{ color: 'var(--color-error)' }}>
                {result.incorrectCount}
              </div>
              <div className="text-small">Incorrect</div>
            </div>
            <div className="summary-tile">
              <div className="stat-value">{result.unansweredCount}</div>
              <div className="text-small">Unanswered</div>
            </div>
          </div>

          <p className="text-small" style={{ margin: 0 }}>
            <strong>Scoring rule:</strong> Correct responses earn question marks, incorrect
            responses deduct configured negative marks, and unanswered items score 0. Percentages
            are rounded to 2 decimal places and bounded between 0% and 100%.
          </p>
        </section>

        <section className="card">
          <h2 className="card-title" style={{ marginBottom: '0.85rem' }}>
            Topic Breakdown
          </h2>
          <HorizontalBarChart items={topicItems} />
        </section>
      </div>

      <section className="card section-gap">
        <div className="card-header">
          <h2 className="card-title">Question Analysis</h2>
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
                <th scope="col">Result</th>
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

      <div className="no-print row-wrap">
        {examStillExists && (
          <Link to={`/exams/${examSnapshot.id}/instructions`} className="btn btn-primary">
            Retake Examination
          </Link>
        )}
        <Link to="/dashboard" className="btn btn-secondary">
          Return to Dashboard
        </Link>
        <Link to="/history" className="btn btn-ghost">
          Exam History
        </Link>
      </div>
    </div>
  );
}
