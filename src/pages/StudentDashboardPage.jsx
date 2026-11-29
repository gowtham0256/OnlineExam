import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { TrendLineChart } from '../components/analytics/Charts.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { IconBook, IconChart, IconCheck, IconClock } from '../components/common/Icons.jsx';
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

  const trendData = useMemo(
    () =>
      [...userSubmissions]
        .slice(0, 8)
        .reverse()
        .map((sub, idx) => ({
          id: sub.id,
          label: `#${idx + 1}`,
          title: sub.examSnapshot?.title,
          date: new Date(sub.submittedAt).toLocaleDateString(),
          value: sub.result?.percentage || 0,
        })),
    [userSubmissions]
  );

  const recentSubmissions = userSubmissions.slice(0, 5);
  const featuredExams = publishedExams.slice(0, 3);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name || 'Student'}</h1>
          <p className="page-subtitle">
            Track your examination scores, resume incomplete tests, and pick recommended practice tracks.
          </p>
        </div>
        <div className="page-actions">
          <Link to="/exams" className="btn btn-primary">
            Browse All Examinations
          </Link>
        </div>
      </div>

      {activeAttempt && (
        <div
          className="alert alert-info"
          role="region"
          aria-label="Incomplete examination recovery"
          style={{
            marginBottom: '1.25rem',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <strong>Incomplete Examination Detected:</strong>{' '}
            <span>{activeAttempt.examSnapshot?.title}</span>
          </div>
          <Link
            to={`/exam/${activeAttempt.examId}/take`}
            className="btn btn-primary btn-sm"
          >
            Continue Incomplete Examination
          </Link>
        </div>
      )}

      <div className="grid-stats" style={{ marginBottom: '1.5rem' }}>
        <StatCard
          label="Total Attempted"
          value={stats.totalAttempted}
          helper="Submitted assessments"
          icon={<IconBook size={18} />}
        />
        <StatCard
          label="Completed Exams"
          value={stats.completedCount}
          helper={`${stats.passCount} passed • ${stats.failCount} failed`}
          icon={<IconCheck size={18} />}
          accent="success"
        />
        <StatCard
          label="Average Score"
          value={`${stats.averageScore}%`}
          helper={`Pass rate: ${stats.passRate}%`}
          icon={<IconChart size={18} />}
        />
        <StatCard
          label="Highest Score"
          value={`${stats.highestScore}%`}
          helper={
            stats.averageTimeSeconds > 0
              ? `Avg time: ${formatHumanDuration(stats.averageTimeSeconds)}`
              : 'No attempts yet'
          }
          icon={<IconClock size={18} />}
          accent="warning"
        />
      </div>

      <div className="grid-two-col" style={{ marginBottom: '1.5rem' }}>
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Performance Trend</h2>
            <Link to="/analytics" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
              Full Analytics →
            </Link>
          </div>
          {trendData.length > 0 ? (
            <TrendLineChart
              data={trendData}
              ariaLabel="Recent examination score percentages"
            />
          ) : (
            <EmptyState
              title="No score trend yet"
              description="Complete your first examination to visualize score progression over time."
              action={
                <Link to="/exams" className="btn btn-primary btn-sm">
                  Start an Examination
                </Link>
              }
            />
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Recommended Practice</h2>
          </div>
          <p style={{ fontSize: '0.86rem', marginBottom: '0.85rem' }}>
            {userSubmissions.length > 0
              ? 'Suggested categories prioritized by your lowest recent averages and unexplored topics:'
              : 'Recommended starter categories to establish your baseline:'}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {stats.recommendedCategories.map((cat) => (
              <div
                key={cat}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  padding: '0.7rem 0.85rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-surface-muted)',
                }}
              >
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{cat}</span>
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

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h2 className="card-title">Recent Examination History</h2>
          <Link to="/history" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
            View All History →
          </Link>
        </div>

        {recentSubmissions.length === 0 ? (
          <EmptyState
            title="No examination attempts recorded"
            description="Your completed examinations, scores, and answer reviews will appear here."
          />
        ) : (
          <div className="table-scroll" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Examination</th>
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
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {sub.examSnapshot?.category}
                      </div>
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

      <section>
        <div className="card-header" style={{ marginBottom: '1rem' }}>
          <h2 className="card-title" style={{ fontSize: '1.15rem' }}>
            Available Examinations
          </h2>
          <Link to="/exams" style={{ fontSize: '0.88rem', fontWeight: 500 }}>
            See all ({publishedExams.length}) →
          </Link>
        </div>
        <div className="grid-cards">
          {featuredExams.map((exam) => (
            <ExamCard key={exam.id} exam={exam} questions={questions} />
          ))}
        </div>
      </section>
    </div>
  );
}
