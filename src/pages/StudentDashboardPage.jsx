import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { StatCard } from '../components/dashboard/StatCard.jsx';
import { ExamCard } from '../components/examination/ExamCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useExamData } from '../context/ExamDataContext.jsx';
import { computeDashboardStats } from '../utils/analytics.js';
import { formatHumanDuration } from '../utils/timer.js';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { exams, questions, submissions, activeAttempt } = useExamData();

  const userSubmissions = useMemo(
    () => submissions.filter((s) => s.userId === user?.id),
    [submissions, user?.id]
  );

  const publishedExams = useMemo(
    () => exams.filter((e) => e.published !== false),
    [exams]
  );

  const stats = useMemo(
    () => computeDashboardStats(userSubmissions, publishedExams),
    [userSubmissions, publishedExams]
  );

  const recentSubmissions = userSubmissions.slice(0, 5);
  const featuredExams = publishedExams.slice(0, 3);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name || 'Student'}</h1>
          <p className="page-subtitle">
            View available assessments, resume active tests, and review recent attempts.
          </p>
        </div>
        <div className="page-actions">
          <Link to="/exams" className="btn btn-primary">
            All Assessments
          </Link>
        </div>
      </div>

      {activeAttempt && (
        <div
          className="alert alert-info section-gap row-between"
          role="region"
          aria-label="Incomplete examination recovery"
        >
          <div>
            <strong>Assessment in progress:</strong>{' '}
            <span>{activeAttempt.examSnapshot?.title}</span>
          </div>
          <Link to={`/exam/${activeAttempt.examId}/take`} className="btn btn-primary btn-sm">
            Continue Incomplete Examination
          </Link>
        </div>
      )}

      <div className="grid-stats section-gap">
        <StatCard
          label="Total Attempted"
          value={stats.totalAttempted}
          helper="Submitted tests"
        />
        <StatCard
          label="Completed"
          value={stats.completedCount}
          helper={`${stats.passCount} passed, ${stats.failCount} failed`}
        />
        <StatCard
          label="Average Score"
          value={`${stats.averageScore}%`}
          helper={`Pass rate: ${stats.passRate}%`}
        />
        <StatCard
          label="Highest Score"
          value={`${stats.highestScore}%`}
          helper={
            stats.averageTimeSeconds > 0
              ? `Avg time: ${formatHumanDuration(stats.averageTimeSeconds)}`
              : 'No attempts yet'
          }
        />
      </div>

      <section className="section-gap">
        <div className="card-header">
          <h2 className="card-title" style={{ fontSize: '1.05rem' }}>
            Available Assessments
          </h2>
          <Link to="/exams" className="text-small" style={{ color: 'var(--color-primary)', fontWeight: 500 }}>
            View all ({publishedExams.length})
          </Link>
        </div>
        <div className="grid-cards">
          {featuredExams.map((exam) => (
            <ExamCard key={exam.id} exam={exam} questions={questions} />
          ))}
        </div>
      </section>

      <div className="grid-two-col">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Attempts</h2>
            <Link to="/history" className="text-small" style={{ color: 'var(--color-primary)', fontWeight: 500 }}>
              Full History
            </Link>
          </div>

          {recentSubmissions.length === 0 ? (
            <EmptyState
              title="No examination attempts yet"
              description="Submitted assessments and scores will appear in this table."
              action={
                <Link to="/exams" className="btn btn-primary btn-sm">
                  Start an Assessment
                </Link>
              }
            />
          ) : (
            <div className="table-scroll" style={{ border: 'none' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Assessment</th>
                    <th scope="col">Date</th>
                    <th scope="col">Score</th>
                    <th scope="col">Status</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSubmissions.map((sub) => (
                    <tr key={sub.id}>
                      <td>
                        <strong>{sub.examSnapshot?.title}</strong>
                        <div className="text-small">{sub.examSnapshot?.category}</div>
                      </td>
                      <td>{new Date(sub.submittedAt).toLocaleDateString()}</td>
                      <td>
                        {sub.result?.totalScore}/{sub.result?.maxMarks} ({sub.result?.percentage}%)
                      </td>
                      <td>
                        <span className={`badge ${sub.result?.passed ? 'badge-success' : 'badge-error'}`}>
                          {sub.result?.passed ? 'Passed' : 'Failed'}
                        </span>
                      </td>
                      <td>
                        <Link to={`/results/${sub.id}`} className="btn btn-secondary btn-sm">
                          View Result
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Recommended Practice</h2>
          </div>
          <p className="text-small" style={{ marginBottom: '0.75rem' }}>
            {userSubmissions.length > 0
              ? 'Subjects prioritized from your lowest recent scores and unattempted topics:'
              : 'Suggested starting subjects:'}
          </p>
          <div className="stack-sm">
            {stats.recommendedCategories.map((cat) => (
              <div
                key={cat}
                className="demo-box row-between"
                style={{ padding: '0.6rem 0.75rem' }}
              >
                <span style={{ fontWeight: 500, fontSize: '0.88rem' }}>{cat}</span>
                <Link
                  to={`/exams?category=${encodeURIComponent(cat)}`}
                  className="btn btn-secondary btn-sm"
                >
                  Practice
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
